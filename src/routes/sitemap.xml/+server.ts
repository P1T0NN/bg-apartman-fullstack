// SVELTEKIT IMPORTS
import { error } from '@sveltejs/kit';

// LIBRARIES
import {
	fetchHostCollection,
	getHostCollectionUrls
} from '@/features/accommodations/server/hostCollection.server.js';

// TYPES
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const accommodations = await fetchHostCollection();
	if (!accommodations.length) error(404);

	const entries = getHostCollectionUrls(url.origin)
		.map(({ url }) => `<url><loc>${url.href}</loc></url>`)
		.join('\n');
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
	);
};
