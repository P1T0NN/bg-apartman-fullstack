/**
 * One-off for copying v2 dev to v2 prod. Run with bun:
 * `bun --env-file=.env scripts/copy-listing-images.ts <unzipped dev export> --source-url <dev STORAGE_PUBLIC_URL> --bucket bgapartman`
 * Copies every photo the exported listings reference from the dev bucket (read through its
 * public URL) into the bucket of the loaded credentials. Objects already there are skipped,
 * so a re-run only copies what is missing. Delete this script after the prod copy.
 */
import {
	HeadObjectCommand,
	PutObjectCommand,
	S3Client,
	S3ServiceException
} from '@aws-sdk/client-s3';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

function flag(name: string): string | undefined {
	const index = process.argv.indexOf(name);
	return index === -1 ? undefined : process.argv[index + 1];
}

const exportDir = process.argv[2];
const listingsFile = exportDir && join(exportDir, 'accommodations', 'documents.jsonl');
if (!listingsFile || !existsSync(listingsFile))
	throw new Error('Pass the unzipped Convex export folder as the first argument.');
const sourceUrl = flag('--source-url')?.replace(/\/$/, '');
if (!sourceUrl) throw new Error('--source-url (the dev STORAGE_PUBLIC_URL) is required.');
const bucket = flag('--bucket');
// The flag must name the bucket the loaded credentials are for; never guess between dev and prod.
if (!bucket || bucket !== process.env.STORAGE_BUCKET_NAME)
	throw new Error(`--bucket must equal STORAGE_BUCKET_NAME (${process.env.STORAGE_BUCKET_NAME}).`);
const { STORAGE_ENDPOINT, STORAGE_ACCESS_KEY_ID, STORAGE_SECRET_ACCESS_KEY } = process.env;
if (!STORAGE_ENDPOINT || !STORAGE_ACCESS_KEY_ID || !STORAGE_SECRET_ACCESS_KEY)
	throw new Error(
		'STORAGE_ENDPOINT, STORAGE_ACCESS_KEY_ID and STORAGE_SECRET_ACCESS_KEY are required.'
	);

const client = new S3Client({
	region: 'auto',
	endpoint: STORAGE_ENDPOINT,
	credentials: { accessKeyId: STORAGE_ACCESS_KEY_ID, secretAccessKey: STORAGE_SECRET_ACCESS_KEY }
});

async function exists(key: string): Promise<boolean> {
	try {
		await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
		return true;
	} catch (error) {
		const missing = error instanceof S3ServiceException && error.$metadata.httpStatusCode === 404;
		if (missing) return false;
		throw error;
	}
}

const listingSchema = z.object({ imageKeys: z.array(z.string().min(1)) });
const keys = [
	...new Set(
		readFileSync(listingsFile, 'utf8')
			.split('\n')
			.filter(Boolean)
			.flatMap((line) => listingSchema.parse(JSON.parse(line)).imageKeys)
	)
];

let copied = 0;
let skipped = 0;
for (const [index, key] of keys.entries()) {
	if (await exists(key)) {
		skipped++;
		continue;
	}
	const response = await fetch(`${sourceUrl}/${key}`, { signal: AbortSignal.timeout(30_000) });
	if (!response.ok) throw new Error(`Source ${key}: HTTP ${response.status}`);
	await client.send(
		new PutObjectCommand({
			Bucket: bucket,
			Key: key,
			Body: new Uint8Array(await response.arrayBuffer()),
			ContentType: response.headers.get('content-type') ?? 'image/webp'
		})
	);
	copied++;
	if ((index + 1) % 50 === 0) console.log(`${index + 1}/${keys.length}`);
}
console.log(
	`Bucket ${bucket}: ${copied} copied, ${skipped} already present, ${keys.length} total.`
);
