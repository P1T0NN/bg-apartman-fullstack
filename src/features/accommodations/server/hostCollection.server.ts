// SVELTEKIT IMPORTS
import { base } from '$app/paths';
import { PUBLIC_ORIGIN } from '$env/static/public';

// LIBRARIES
import { localizeUrl, locales } from '@/lib/paraglide/runtime';
import { api, getConvexClient } from '@/shared/lib/convexHttpClient.server.js';

export function getHostCollectionUrls(origin: string) {
	const url = new URL(`${base}/apartments`, PUBLIC_ORIGIN || origin);
	return locales.map((locale) => ({ locale, url: localizeUrl(url, { locale }) }));
}

export function fetchHostCollection() {
	return getConvexClient().query(
		api.tables.accommodations.queries.fetchHostCollection.fetchHostCollection,
		{}
	);
}
