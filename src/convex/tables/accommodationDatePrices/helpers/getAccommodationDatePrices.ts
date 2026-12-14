// LIBRARIES
import { ConvexError } from 'convex/values';

// CONFIG
import { BOOKINGS_CONFIG } from '../../../../shared/features/bookings/config.js';

// TYPES
import type { QueryCtx } from '../../../_generated/server.js';
import type { Doc } from '../../../_generated/dataModel.js';
import type { BackendErrorData } from '../../../../shared/types/types.js';

/**
 * Custom base rates keyed by ISO date in `[fromDate, beforeDate)`, or from `fromDate` on.
 * Monthly listings never use date prices. Incomplete reads are rejected, never truncated.
 */
export async function getAccommodationDatePrices(
	ctx: QueryCtx,
	accommodation: Doc<'accommodations'>,
	fromDate: string,
	beforeDate?: string
): Promise<Record<string, number>> {
	if (accommodation.monthlyRental) return {};
	const rows = await ctx.db
		.query('accommodationDatePrices')
		.withIndex('by_accommodation_id_date', (q) => {
			const from = q.eq('accommodationId', accommodation._id).gte('date', fromDate);
			return beforeDate === undefined ? from : from.lt('date', beforeDate);
		})
		.take(BOOKINGS_CONFIG.AVAILABILITY_CHECK_LIMIT + 1);

	if (rows.length > BOOKINGS_CONFIG.AVAILABILITY_CHECK_LIMIT) {
		throw new ConvexError<BackendErrorData>({ code: 'BOOKING_AVAILABILITY_UNAVAILABLE' });
	}

	return Object.fromEntries(rows.map((row) => [row.date, row.pricePerNightMinor]));
}
