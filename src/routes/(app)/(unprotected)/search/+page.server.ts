// SVELTEKIT IMPORTS
import { resolve } from '$app/paths';
import { redirect } from '@sveltejs/kit';

// LIBRARIES
import { getLocale } from '@/lib/paraglide/runtime';
import { z } from 'zod';

// CONFIG
import { UNPROTECTED_PAGE_ENDPOINTS } from '@/shared/constants/pageEndpoints.js';

// SCHEMAS
import { searchLocationSchema } from '@/shared/features/search/schemas/searchSchemas.js';

// TYPES
import type { PageServerLoad } from './$types';

const placeDetailsResponseSchema = z.object({
	country: z.string().nullable(),
	city: z.string().nullable(),
	position: z.object({ lat: z.number(), lng: z.number() }).nullable()
});

export const load: PageServerLoad = async ({ fetch, url }) => {
	const parsedLocation = searchLocationSchema.safeParse({
		placeId: url.searchParams.get('location')
	});
	if (!parsedLocation.success) redirect(307, UNPROTECTED_PAGE_ENDPOINTS.ROOT);

	const endpoint = resolve('/api/places/[placeId]', {
		placeId: parsedLocation.data.placeId
	});

	async function getPlaceDetails(languageCode: string) {
		const detailsUrl = new URL(endpoint, url);
		detailsUrl.searchParams.set('languageCode', languageCode);
		const response = await fetch(detailsUrl);
		if (!response.ok) throw new Error(`Place details failed with ${response.status}`);

		const parsedDetails = placeDetailsResponseSchema.safeParse(await response.json());
		if (!parsedDetails.success) throw new Error('Unexpected place details response');
		return parsedDetails.data;
	}

	try {
		const locale = getLocale();
		// Listings store Google's English names ("Belgrade", "Serbia"), so matching always uses
		// English while the destination label stays in the visitor's language.
		const [placeDetails, englishDetails] = await Promise.all([
			getPlaceDetails(locale),
			locale === 'en' ? null : getPlaceDetails('en')
		]);
		const { city, country } = englishDetails ?? placeDetails;
		return { placeDetails, searchLocation: { city, country } };
	} catch (error) {
		console.error('[SearchPage] place details failed', error);
		return { placeDetails: null, searchLocation: null };
	}
};
