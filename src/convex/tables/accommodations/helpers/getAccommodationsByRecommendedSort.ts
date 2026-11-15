// TYPES
import type { QueryCtx } from '../../../_generated/server.js';

/** Loyalty listings first, then higher recommendation scores, then lower nightly prices and creation time. */
export function getAccommodationsByRecommendedSort(ctx: QueryCtx, country?: string, city?: string) {
	const query = ctx.db.query('accommodations');

	if (!country) return query.withIndex('by_search_rank_recommendation_price').order('asc');

	if (city) {
		return query
			.withIndex('by_address_country_city_search_rank_recommendation_price', (q) =>
				q.eq('address.country', country).eq('address.city', city)
			)
			.order('asc');
	}

	return query
		.withIndex('by_address_country_search_rank_recommendation_price', (q) =>
			q.eq('address.country', country)
		)
		.order('asc');
}
