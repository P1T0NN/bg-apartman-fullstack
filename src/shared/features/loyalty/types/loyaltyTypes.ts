// DATA
import type { LOYALTY_LEVELS } from '../data/loyaltyData.js';
import type { z } from 'zod';
import type { monthlyRentalSchema } from '../../accommodations/schemas/accommodationSchemas.js';

export type LoyaltyLevel = 0 | 1 | 2 | 3;
export type LoyaltyDiscountMode = 'best' | 'stack';
export type LoyaltyServices = { parking: boolean; breakfast: boolean; spa: boolean };

/** A configured loyalty tier and the benefits it includes. */
export type LoyaltyTier = (typeof LOYALTY_LEVELS)[number];

/** Nightly rates and discounts quoted by the pricing helpers. */
export type NightlyPricing = {
	monthlyRental?: z.infer<typeof monthlyRentalSchema>;
	pricePerNightMinor: number;
	discountBps: number;
	loyaltyDiscountBps?: number;
	weekendPricePerNightMinor?: number | null;
	/** Host-set base rates keyed by property-local ISO date; they replace regular and weekend rates. */
	customPrices?: Record<string, number>;
};

/** Accepted booking terms, never reconstructed from the current member or property. */
export type LoyaltyBookingBenefits = {
	level: LoyaltyLevel;
	discountMode: LoyaltyDiscountMode;
	propertyDiscountBps: number;
	loyaltyDiscountBps: number;
	propertySavingsMinor: number;
	loyaltySavingsMinor: number;
	parking: boolean;
	breakfast: 'none' | 'up_to_two' | 'all';
	breakfastGuests: number;
	spa: boolean;
};
