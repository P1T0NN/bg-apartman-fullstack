// LIBRARIES
import { literals } from 'convex-helpers/validators';
import { defineTable } from 'convex/server';
import { v } from 'convex/values';
import { loyaltyServicesValidator } from '../loyaltyMemberships/validators/loyaltyBenefitsValidators.js';

// CONFIG
import { ACCOMMODATION_TYPES } from '../../../shared/features/accommodations/data/accommodationsData.js';
import { MONTHLY_CONTRACT_OPTIONS } from '../../../shared/features/accommodations/schemas/accommodationSchemas.js';

export const monthlyRentalValidator = v.object({
	pricePerMonthMinor: v.number(),
	whiteCardProvided: v.boolean(),
	contractRequirement: literals(...MONTHLY_CONTRACT_OPTIONS)
});

export const accommodations = defineTable({
	// Set server-side from the authenticated user when creating a listing.
	ownerId: v.string(),
	name: v.string(),
	description: v.string(),
	type: literals(...ACCOMMODATION_TYPES),
	spaceType: literals('entire', 'private', 'shared'),
	address: v.object({
		street: v.string(),
		streetNumber: v.string(),
		city: v.string(),
		postalCode: v.optional(v.string()),
		country: v.string()
	}),
	latitude: v.number(),
	longitude: v.number(),
	maxGuests: v.number(),
	bedrooms: v.number(),
	beds: v.number(),
	bathrooms: v.number(),
	// Integer minor units in the platform currency, e.g. 7500 = 75.00.
	pricePerNightMinor: v.number(),
	monthlyRental: v.optional(monthlyRentalValidator),
	discountBps: v.number(),
	weekendPricePerNightMinor: v.union(v.number(), v.null()),
	effectivePricePerNightMinor: v.number(),
	/** Negative recommendation score: ascending index order ranks higher scores, then lower prices. */
	recommendationSortKey: v.number(),
	/** Zero until the published review count reaches the public rating threshold. */
	guestRatingAverage: v.number(),
	guestReviewCount: v.number(),
	amenities: v.array(v.string()),
	// Only admins opt properties in; backfilled to false on existing listings.
	loyaltyEligible: v.boolean(),
	/** 0 for loyalty listings, 1 otherwise: ascending search indexes rank loyalty first. Mirrors loyaltyEligible. */
	searchRank: v.optional(v.number()),
	// Explicit service commitments; ordinary listing edits cannot grant loyalty rewards.
	loyaltyServices: v.optional(loyaltyServicesValidator),
	// Ordered R2 keys; the first image is the cover.
	imageKeys: v.array(v.string()),
	checkInStart: v.string(), // Local property time, HH:mm.
	/** Required IANA timezone for interpreting local check-in times. */
	timeZone: v.string(),
	checkInEnd: v.string(), // Local property time, HH:mm.
	checkOut: v.string(), // Local property time, HH:mm.
	minimumStay: v.number(),
	maximumStay: v.optional(v.number()),
	smokingAllowed: v.boolean(),
	petsAllowed: v.boolean(),
	partiesAllowed: v.boolean(),
	houseRules: v.string(),
	// Historical listings require host approval; new saves write the selected mode.
	supportedPaymentMethods: literals('cash', 'online', 'both'),
	bookingMode: v.optional(literals('request', 'instant')),
	// Required arrival-today setting, backfilled on legacy listings.
	sameDayReservation: v.boolean(),
	cancellationPolicy: v.union(
		v.object({ version: v.literal(1), mode: literals('flexible', 'moderate', 'firm') }),
		v.object({ version: v.literal(1), mode: v.literal('full_refund') }),
		v.object({
			version: v.literal(1),
			mode: v.literal('custom'),
			fiveToSevenDays: literals(100, 50, 0),
			threeToFiveDays: literals(100, 50, 0),
			oneToThreeDays: literals(100, 50, 0),
			under24Hours: literals(100, 50, 0)
		})
	),
	status: literals('published', 'unpublished', 'deleted'),
	// Required on every listing; legacy seeded rows use the booking-fee plan.
	billingPlanId: literals('flat_fee', 'booking_fee', 'free'),
	billingTerms: v.union(
		v.object({
			model: v.literal('flat_fee'),
			amountMinor: v.number(),
			currency: v.string(),
			intervalMonths: v.number()
		}),
		v.object({ model: v.literal('booking_fee'), commissionBps: v.number() }),
		v.object({ model: v.literal('free') })
	),
	/** Platform eligibility, separate from the host's publish/pause choice. */
	billingStatus: literals('pending_payment', 'active'),
	/** Paid/free period deadline; null means no paid period, or permanent free access. */
	billingPeriodEndsAt: v.union(v.number(), v.null()),
	/** Set with `status: 'deleted'`; the tombstone keeps booking and review receipts resolvable. */
	deletedAt: v.optional(v.number()),
	deletedBy: v.optional(v.string()),
	updatedAt: v.number() // Unix milliseconds; Convex supplies _creationTime.
})
	// Retained for _creationTime ordering; owner list queries sort newest first.
	// eslint-disable-next-line @convex-dev/no-duplicate-indexes
	.index('by_owner_id', ['ownerId'])
	.index('by_owner_id_type', ['ownerId', 'type'])
	.index('by_status', ['status'])
	.index('by_billing_plan_id', ['billingPlanId'])
	.index('by_billing_status', ['billingStatus'])
	// Retain creation-time ordering for destination map searches.
	// eslint-disable-next-line @convex-dev/no-duplicate-indexes
	.index('by_address_country_city', ['address.country', 'address.city'])
	.index('by_latitude', ['latitude'])
	.index('by_monthly_price', ['monthlyRental.pricePerMonthMinor'])
	.index('by_address_country_monthly_price', [
		'address.country',
		'monthlyRental.pricePerMonthMinor'
	])
	.index('by_address_country_city_monthly_price', [
		'address.country',
		'address.city',
		'monthlyRental.pricePerMonthMinor'
	])
	// Search sorts put loyalty listings first: searchRank for ascending, loyaltyEligible for descending.
	.index('by_search_rank_price', ['searchRank', 'effectivePricePerNightMinor'])
	.index('by_loyalty_eligible_price', ['loyaltyEligible', 'effectivePricePerNightMinor'])
	.index('by_guest_rating_average_guest_review_count', ['guestRatingAverage', 'guestReviewCount'])
	.index('by_address_country_guest_rating_average_guest_review_count', [
		'address.country',
		'guestRatingAverage',
		'guestReviewCount'
	])
	.index('by_address_country_city_guest_rating_average_guest_review_count', [
		'address.country',
		'address.city',
		'guestRatingAverage',
		'guestReviewCount'
	])
	.index('by_address_country_search_rank_price', [
		'address.country',
		'searchRank',
		'effectivePricePerNightMinor'
	])
	.index('by_address_country_loyalty_eligible_price', [
		'address.country',
		'loyaltyEligible',
		'effectivePricePerNightMinor'
	])
	.index('by_address_country_city_search_rank_price', [
		'address.country',
		'address.city',
		'searchRank',
		'effectivePricePerNightMinor'
	])
	.index('by_address_country_city_loyalty_eligible_price', [
		'address.country',
		'address.city',
		'loyaltyEligible',
		'effectivePricePerNightMinor'
	])
	.index('by_search_rank_recommendation_price', [
		'searchRank',
		'recommendationSortKey',
		'effectivePricePerNightMinor'
	])
	.index('by_loyalty_eligible_recommendation_sort_key_price', [
		'loyaltyEligible',
		'recommendationSortKey',
		'effectivePricePerNightMinor'
	])
	.index('by_address_country_search_rank_recommendation_price', [
		'address.country',
		'searchRank',
		'recommendationSortKey',
		'effectivePricePerNightMinor'
	])
	.index('by_address_country_city_search_rank_recommendation_price', [
		'address.country',
		'address.city',
		'searchRank',
		'recommendationSortKey',
		'effectivePricePerNightMinor'
	])
	.searchIndex('search_name', {
		searchField: 'name',
		filterFields: ['ownerId', 'type', 'status', 'billingPlanId', 'billingStatus']
	});
