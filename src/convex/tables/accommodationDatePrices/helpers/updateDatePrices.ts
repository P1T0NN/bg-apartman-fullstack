// LIBRARIES
import { ConvexError } from 'convex/values';

// HELPERS
import { getOwnedCalendarRange } from '../../accommodationBlockedDates/helpers/getOwnedCalendarRange.js';

// UTILS
import { calculateDiscountedPrice } from '../../../../shared/features/accommodations/utils/calculateAccommodationPricing.js';

// CONFIG
import { ACCOMMODATION_CONFIG } from '../../../../shared/features/accommodations/config.js';

// TYPES
import type { MutationCtx } from '../../../_generated/server.js';
import type { Id } from '../../../_generated/dataModel.js';
import type { UserIdentity } from 'convex/server';
import type { BackendErrorData } from '../../../../shared/types/types.js';

/**
 * Sets (or with `null` resets) the base rate of each inclusive date atomically. Existing
 * bookings keep their frozen prices; only new quotes and bookings use the change.
 */
export async function updateDatePrices(
	ctx: MutationCtx & { identity: UserIdentity },
	args: { accommodationId: Id<'accommodations'>; startDate: string; lastDate: string },
	pricePerNightMinor: number | null
): Promise<null> {
	const { accommodation, start, last } = await getOwnedCalendarRange(ctx, args);
	if (accommodation.monthlyRental)
		throw new ConvexError<BackendErrorData>({ code: 'INVALID_DATE_PRICE' });

	const invalidPrice =
		pricePerNightMinor !== null &&
		(!Number.isInteger(pricePerNightMinor) ||
			pricePerNightMinor > ACCOMMODATION_CONFIG.MAX_NIGHTLY_PRICE_MINOR ||
			calculateDiscountedPrice(pricePerNightMinor, accommodation.discountBps) < 1);
	if (invalidPrice) throw new ConvexError<BackendErrorData>({ code: 'INVALID_DATE_PRICE' });

	// At most 30 rows under the one-row-per-night invariant.
	for (let date = start; date.compare(last) <= 0; date = date.add({ days: 1 })) {
		const iso = date.toString();
		const existing = await ctx.db
			.query('accommodationDatePrices')
			.withIndex('by_accommodation_id_date', (q) =>
				q.eq('accommodationId', args.accommodationId).eq('date', iso)
			)
			.unique();
		if (pricePerNightMinor === null) {
			if (existing) await ctx.db.delete('accommodationDatePrices', existing._id);
		} else if (existing) {
			await ctx.db.patch('accommodationDatePrices', existing._id, { pricePerNightMinor });
		} else {
			await ctx.db.insert('accommodationDatePrices', {
				accommodationId: args.accommodationId,
				date: iso,
				pricePerNightMinor
			});
		}
	}
	return null;
}
