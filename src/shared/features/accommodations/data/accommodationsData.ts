// CONFIG
import { ACCOMMODATION_CONFIG } from '../config.js';

// TYPES
import type { AccommodationDetails } from '../schemas/accommodationSchemas.js';

export const ACCOMMODATION_TYPES = [
	'apartment',
	'studio',
	'house',
	'villa',
	'room',
	'other'
] as const;

export const ACCOMMODATION_SORTS = [
	'recommended',
	'price-asc',
	'price-desc',
	'guest-rating'
] as const;

export const AMENITIES = [
	{ key: 'wifi', group: 'essentials', icon: 'icon-[lucide--wifi]' },
	{ key: 'kitchen', group: 'essentials', icon: 'icon-[lucide--cooking-pot]' },
	{ key: 'air-conditioning', group: 'essentials', icon: 'icon-[lucide--snowflake]' },
	{ key: 'heating', group: 'essentials', icon: 'icon-[lucide--heater]' },
	{ key: 'towels', group: 'essentials', icon: 'icon-[lucide--bath]' },
	{ key: 'washer', group: 'essentials', icon: 'icon-[lucide--washing-machine]' },
	{ key: 'dryer', group: 'essentials', icon: 'icon-[lucide--wind]' },
	{ key: 'dishwasher', group: 'essentials', icon: 'icon-[lucide--utensils]' },
	{ key: 'refrigerator', group: 'essentials', icon: 'icon-[lucide--refrigerator]' },
	{ key: 'coffee-maker', group: 'essentials', icon: 'icon-[lucide--coffee]' },
	{ key: 'breakfast', group: 'essentials', icon: 'icon-[lucide--croissant]' },
	{ key: 'baby-friendly', group: 'essentials', icon: 'icon-[lucide--baby]' },
	{ key: 'self-check-in', group: 'essentials', icon: 'icon-[lucide--key-round]' },
	{ key: 'workspace', group: 'work', icon: 'icon-[lucide--monitor]' },
	{ key: 'tv', group: 'work', icon: 'icon-[lucide--tv]' },
	{ key: 'parking', group: 'outdoors', icon: 'icon-[lucide--car-front]' },
	{ key: 'elevator', group: 'outdoors', icon: 'icon-[lucide--arrow-up-down]' },
	{ key: 'garden', group: 'outdoors', icon: 'icon-[lucide--trees]' },
	{ key: 'balcony-terrace', group: 'outdoors', icon: 'icon-[lucide--sun]' },
	{ key: 'pool', group: 'outdoors', icon: 'icon-[lucide--waves]' },
	{ key: 'spa-wellness', group: 'outdoors', icon: 'icon-[lucide--sparkles]' },
	{ key: 'gym', group: 'outdoors', icon: 'icon-[lucide--dumbbell]' }
] as const;

export const AMENITY_KEYS = AMENITIES.map((amenity) => amenity.key);

export const POPULAR_AMENITY_KEYS = [
	'wifi',
	'parking',
	'kitchen',
	'air-conditioning',
	'pool',
	'washer',
	'tv',
	'heating'
] as const satisfies readonly (typeof AMENITIES)[number]['key'][];

export const DEFAULT_CANCELLATION_POLICY_DRAFT = {
	...ACCOMMODATION_CONFIG.CANCELLATION_DEFAULT_POLICY
};

export const EMPTY_ACCOMMODATION: Omit<
	Extract<AccommodationDetails, { rentalType: 'short_term' }>,
	'latitude' | 'longitude' | 'rentalType'
> = {
	imageKeys: [],
	name: '',
	description: '',
	type: 'apartment',
	spaceType: 'entire',
	address: { street: '', streetNumber: '', city: '', postalCode: '', country: '' },
	maxGuests: 2,
	bedrooms: 1,
	beds: 1,
	bathrooms: 1,
	nightlyPrice: 0,
	discountPercent: 0,
	weekendPrice: null,
	supportedPaymentMethods: 'cash',
	amenities: [],
	checkInStart: '14:00',
	timeZone: '',
	checkInEnd: '22:00',
	checkOut: '11:00',
	minimumStay: 1,
	smokingAllowed: false,
	petsAllowed: false,
	partiesAllowed: false,
	houseRules: '',
	bookingMode: 'request',
	sameDayReservation: false,
	cancellationPolicy: DEFAULT_CANCELLATION_POLICY_DRAFT
};
