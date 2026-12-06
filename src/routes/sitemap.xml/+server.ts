// SVELTEKIT IMPORTS
import { base } from '$app/paths';
import { PUBLIC_ORIGIN } from '$env/static/public';

// LIBRARIES
import { locales, localizeUrl } from '@/lib/paraglide/runtime';

// TYPES
import type { RequestHandler } from './$types';

const publicPaths = ['/', '/long-stay', '/contact', '/donate', '/help'];

export const GET: RequestHandler = ({ url }) => {
	const origin = PUBLIC_ORIGIN || url.origin;
	const entries = publicPaths
		.flatMap((path) => {
			const pageUrl = new URL(`${base}${path}`, origin);
			return locales.map((locale) => localizeUrl(pageUrl, { locale }).href);
		})
		.map((href) => `<url><loc>${href}</loc></url>`)
		.join('\n');
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
	);
};
