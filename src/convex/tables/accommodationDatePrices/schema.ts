// LIBRARIES
import { defineTable } from 'convex/server';
import { v } from 'convex/values';

/**
 * One host-set base rate for one property-local night. It replaces the regular or weekend
 * rate; listing discounts and loyalty still apply. Missing rows use the listing rates.
 */
export const accommodationDatePrices = defineTable({
	accommodationId: v.id('accommodations'),
	date: v.string(),
	pricePerNightMinor: v.number()
}).index('by_accommodation_id_date', ['accommodationId', 'date']);
