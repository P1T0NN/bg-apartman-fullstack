// TYPES
import type { QueryCtx } from '../../../_generated/server.js';

/**
 * Loyalty listings first, then price in the requested direction. Convex indexes scan one
 * direction, so ascending uses searchRank (0 = loyalty) and descending uses loyaltyEligible.
 */
export function getAccommodationsByPriceSort(
	ctx: QueryCtx,
	direction: 'asc' | 'desc',
	country?: string,
	city?: string,
	monthly = false
) {
	const query = ctx.db.query('accommodations');
	const asc = direction === 'asc';

	if (monthly) {
		const monthlyQuery = country
			? city
				? query.withIndex('by_address_country_city_monthly_price', (q) =>
						q
							.eq('address.country', country)
							.eq('address.city', city)
							.gt('monthlyRental.pricePerMonthMinor', 0)
					)
				: query.withIndex('by_address_country_monthly_price', (q) =>
						q.eq('address.country', country).gt('monthlyRental.pricePerMonthMinor', 0)
					)
			: query.withIndex('by_monthly_price', (q) => q.gt('monthlyRental.pricePerMonthMinor', 0));
		return monthlyQuery.order(direction);
	}

	if (!country) {
		return (
			asc ? query.withIndex('by_search_rank_price') : query.withIndex('by_loyalty_eligible_price')
		).order(direction);
	}

	if (city) {
		return (
			asc
				? query.withIndex('by_address_country_city_search_rank_price', (q) =>
						q.eq('address.country', country).eq('address.city', city)
					)
				: query.withIndex('by_address_country_city_loyalty_eligible_price', (q) =>
						q.eq('address.country', country).eq('address.city', city)
					)
		).order(direction);
	}

	return (
		asc
			? query.withIndex('by_address_country_search_rank_price', (q) =>
					q.eq('address.country', country)
				)
			: query.withIndex('by_address_country_loyalty_eligible_price', (q) =>
					q.eq('address.country', country)
				)
	).order(direction);
}
