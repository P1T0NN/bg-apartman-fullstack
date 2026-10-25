// SVELTEKIT IMPORTS
import { resolve } from '$app/paths';

// LIBRARIES
import { z } from 'zod';

const positionSchema = z.object({
	lat: z.number().finite().min(-90).max(90),
	lng: z.number().finite().min(-180).max(180)
});
const geocodeResponseSchema = z.object({
	position: positionSchema.nullable(),
	city: z.string().nullable(),
	countryCode: z.string().length(2).nullable()
});

export type AccommodationAddress = {
	street: string;
	streetNumber: string;
	city: string;
	postalCode: string;
	country: string;
};

/** Pin position plus the city and country code guest search uses ("Belgrade", not "Beograd"). */
export async function geocodeAccommodationAddress(
	address: AccommodationAddress,
	signal: AbortSignal
) {
	const response = await fetch(resolve('/api/geocode'), {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(address),
		signal
	});
	if (!response.ok) throw new Error('Geocoding failed');
	return geocodeResponseSchema.parse(await response.json());
}
