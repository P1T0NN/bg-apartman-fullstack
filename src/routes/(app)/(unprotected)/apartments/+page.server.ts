// SVELTEKIT IMPORTS
import { redirect } from '@sveltejs/kit';

// LIBRARIES
import { baseLocale, localizeUrl } from '@/lib/paraglide/runtime';
import {
	fetchHostCollection,
	getHostCollectionUrls
} from '@/features/accommodations/server/hostCollection.server.js';

// TYPES
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const urls = getHostCollectionUrls(url.origin);
	const currentUrl = urls.find((entry) => entry.url.pathname === url.pathname);
	if (!currentUrl) redirect(308, localizeUrl(url, { locale: baseLocale }).pathname);

	const accommodations = await fetchHostCollection();
	const isBelgrade =
		accommodations.length > 0 && accommodations.every(({ city }) => city === 'Belgrade');
	return {
		accommodations,
		isBelgrade,
		locale: currentUrl.locale,
		canonicalHref: currentUrl.url.href,
		alternates: urls.map(({ locale, url }) => ({ locale, href: url.href }))
	};
};
