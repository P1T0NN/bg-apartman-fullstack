// UTILS
import { parseIsoDate } from '../../../utils/date.js';
import { calculateDiscountedPrice } from '../../accommodations/utils/calculateAccommodationPricing.js';

// TYPES
import type { NightlyPricing } from '../../loyalty/types/loyaltyTypes.js';

/** Each checkout anniversary is calculated from the original arrival date. */
export function countWholeRentalMonths(checkInDate: string, checkOutDate: string): number {
	const start = parseIsoDate(checkInDate);
	const end = parseIsoDate(checkOutDate);
	if (!start || !end) return 0;

	const months = (end.year - start.year) * 12 + end.month - start.month;
	return months > 0 && start.add({ months }).compare(end) === 0 ? months : 0;
}

function discountedNightlyPrice(price: number, pricing: NightlyPricing): number {
	return calculateDiscountedPrice(
		calculateDiscountedPrice(price, pricing.discountBps),
		pricing.loyaltyDiscountBps ?? 0
	);
}

/** ISO dates are property-local calendar labels. UTC arithmetic avoids browser timezone and DST shifts. */
function isWeekendDate(date: string): boolean {
	const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
	return weekday === 5 || weekday === 6;
}

/** A host's custom date price replaces the regular or weekend base rate; discounts still apply. */
function getCustomPrice(pricing: NightlyPricing, date: string): number | undefined {
	if (pricing.monthlyRental || !pricing.customPrices) return undefined;
	return Object.hasOwn(pricing.customPrices, date) ? pricing.customPrices[date] : undefined;
}

export function getNightlyPricing(pricing: NightlyPricing, date: string) {
	const customPricePerNightMinor = getCustomPrice(pricing, date);
	const custom = customPricePerNightMinor !== undefined;
	const pricePerNightMinor = custom
		? customPricePerNightMinor
		: isWeekendDate(date)
			? (pricing.weekendPricePerNightMinor ?? pricing.pricePerNightMinor)
			: pricing.pricePerNightMinor;
	return {
		custom,
		pricePerNightMinor,
		discountBps: pricing.discountBps,
		effectivePricePerNightMinor: discountedNightlyPrice(pricePerNightMinor, pricing)
	};
}

/** Prices each night, checkout excluded. Custom date prices win over weekend and regular rates. */
export function calculateStayPricing(
	pricing: NightlyPricing,
	checkInDate: string,
	checkOutDate: string
) {
	const start = parseIsoDate(checkInDate);
	const end = parseIsoDate(checkOutDate);
	const hasWeekendRate = pricing.weekendPricePerNightMinor != null;
	let regularNights = 0;
	let weekendNights = 0;
	let customNights = 0;
	let customBaseTotalMinor = 0;
	let customTotalMinor = 0;
	if (start && end) {
		for (let date = start; date.compare(end) < 0; date = date.add({ days: 1 })) {
			const iso = date.toString();
			const customPrice = getCustomPrice(pricing, iso);
			if (customPrice !== undefined) {
				customNights++;
				customBaseTotalMinor += customPrice;
				customTotalMinor += discountedNightlyPrice(customPrice, pricing);
			} else if (hasWeekendRate && isWeekendDate(iso)) weekendNights++;
			else regularNights++;
		}
	}
	const weekendBasePricePerNightMinor = pricing.weekendPricePerNightMinor ?? null;
	const weekendPricePerNightMinor =
		weekendBasePricePerNightMinor === null
			? null
			: discountedNightlyPrice(weekendBasePricePerNightMinor, pricing);
	const monthlyRental = pricing.monthlyRental && {
		...pricing.monthlyRental,
		months: countWholeRentalMonths(checkInDate, checkOutDate)
	};
	return {
		...(monthlyRental && { monthlyRental }),
		regularNights,
		weekendNights,
		weekendBasePricePerNightMinor,
		weekendPricePerNightMinor,
		customNights,
		customBaseTotalMinor,
		customTotalMinor,
		totalMinor: monthlyRental
			? monthlyRental.months * monthlyRental.pricePerMonthMinor
			: regularNights * discountedNightlyPrice(pricing.pricePerNightMinor, pricing) +
				weekendNights * (weekendPricePerNightMinor ?? 0) +
				customTotalMinor
	};
}

type CustomStayPricingFields = 'customNights' | 'customBaseTotalMinor' | 'customTotalMinor';

/** Booking snapshots frozen before custom date prices existed omit the custom fields. */
export type StayPricing = Omit<ReturnType<typeof calculateStayPricing>, CustomStayPricingFields> &
	Partial<Pick<ReturnType<typeof calculateStayPricing>, CustomStayPricingFields>>;
