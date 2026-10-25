import { env } from '$env/dynamic/private';
import { error, json } from '@sveltejs/kit';
import { getAuthState } from '@mmailaender/convex-better-auth-svelte/sveltekit';
import { z } from 'zod';

import type { RequestHandler } from './$types';

const addressSchema = z.object({
	street: z.string().trim().min(3).max(200),
	streetNumber: z.string().trim().max(20),
	city: z.string().trim().min(2).max(100),
	postalCode: z.string().trim().max(20),
	country: z.string().trim().min(2).max(100)
});

const responseSchema = z.object({
	status: z.string(),
	results: z.array(
		z.object({
			address_components: z.array(
				z.object({ long_name: z.string(), short_name: z.string(), types: z.array(z.string()) })
			),
			geometry: z.object({ location: z.object({ lat: z.number(), lng: z.number() }) })
		})
	)
});

const autocompleteResponseSchema = z.object({
	suggestions: z
		.array(z.object({ placePrediction: z.object({ placeId: z.string() }).optional() }))
		.optional()
});

const placeDetailsResponseSchema = z.object({
	addressComponents: z
		.array(z.object({ longText: z.string().optional(), types: z.array(z.string()) }))
		.optional()
});

/**
 * Street-level Google data names Belgrade "Beograd", but guest search matches the city
 * exactly against the English locality its destination lookup returns ("Belgrade").
 * Resolve the name through that same lookup (locality suggestion, then its details).
 */
async function resolveGuestCity(name: string, regionCode: string): Promise<string | null> {
	const apiKey = env.GOOGLE_PLACES_NEW_API_KEY?.trim();
	if (!apiKey) return null;

	const autocomplete = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey },
		body: JSON.stringify({
			input: name,
			includedPrimaryTypes: ['locality'],
			includedRegionCodes: [regionCode.toLowerCase()],
			languageCode: 'en'
		}),
		signal: AbortSignal.timeout(10000)
	});
	if (!autocomplete.ok) return null;
	const suggestions = autocompleteResponseSchema.safeParse(await autocomplete.json());
	const placeId = suggestions.data?.suggestions?.find((suggestion) => suggestion.placePrediction)
		?.placePrediction?.placeId;
	if (!placeId) return null;

	const details = await fetch(
		`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=en`,
		{
			headers: { 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': 'addressComponents' },
			signal: AbortSignal.timeout(10000)
		}
	);
	if (!details.ok) return null;
	const parsed = placeDetailsResponseSchema.safeParse(await details.json());
	const component = (type: string) =>
		parsed.data?.addressComponents?.find((part) => part.types.includes(type))?.longText;
	return component('locality') ?? component('postal_town') ?? null;
}

export const POST: RequestHandler = async ({ request }) => {
	if (!getAuthState().isAuthenticated) throw error(401);

	const apiKey = env.GOOGLE_GEOCODING_API_KEY?.trim();
	if (!apiKey) throw error(503, 'Geocoding is not configured');

	const parsed = addressSchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) throw error(400, 'Invalid address');

	const { street, streetNumber, city, postalCode, country } = parsed.data;
	const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
	url.searchParams.set(
		'address',
		[street, streetNumber, city, postalCode].filter(Boolean).join(', ')
	);
	url.searchParams.set('components', `country:${country}`);
	url.searchParams.set('language', 'en');
	url.searchParams.set('key', apiKey);

	const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
	if (!response.ok) throw error(502, 'Geocoding failed');

	const result = responseSchema.safeParse(await response.json());
	if (!result.success) throw error(502, 'Unexpected geocoding response');
	if (result.data.status === 'ZERO_RESULTS')
		return json({ position: null, city: null, countryCode: null });
	if (result.data.status !== 'OK') throw error(502, 'Geocoding failed');

	const [first] = result.data.results;
	const component = (type: string) =>
		first?.address_components.find((part) => part.types.includes(type));
	const streetCity = component('locality') ?? component('postal_town');
	const regionCode = component('country')?.short_name;
	// A failed city lookup must not block the pin; the host's own city is kept then.
	const guestCity =
		streetCity && regionCode
			? await resolveGuestCity(streetCity.long_name, regionCode).catch(() => null)
			: null;

	return json({
		position: first?.geometry.location ?? null,
		city: guestCity,
		countryCode: regionCode ?? null
	});
};
