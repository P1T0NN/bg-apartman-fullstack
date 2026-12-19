// LIBRARIES
import { ConvexError } from 'convex/values';

// API
import { internal } from '../../../_generated/api.js';

// UTILS
import { calculateDiscountedPrice } from '../../../../shared/features/accommodations/utils/calculateAccommodationPricing.js';
import { getIsoDateInTimeZone } from '../../../../shared/features/timezone/utils/getIsoDateInTimeZone.js';

// CONFIG
import { ACCOMMODATION_CONFIG } from '../../../../shared/features/accommodations/config.js';

// TYPES
import type { MutationCtx } from '../../../_generated/server.js';
import type { Doc } from '../../../_generated/dataModel.js';
import type { BackendErrorData } from '../../../../shared/types/types.js';

/** Owner listings handled per transaction; the rest continue in scheduled batches. */
export const NEW_YEAR_PRICE_BATCH_SIZE = 100;

export function assertValidNewYearPrice(pricePerNightMinor: number | null): void {
	const invalid =
		pricePerNightMinor !== null &&
		(!Number.isInteger(pricePerNightMinor) ||
			pricePerNightMinor < 1 ||
			pricePerNightMinor > ACCOMMODATION_CONFIG.MAX_NIGHTLY_PRICE_MINOR);
	if (invalid) throw new ConvexError<BackendErrorData>({ code: 'INVALID_DATE_PRICE' });
}

/**
 * The upcoming 31 December in the property's own time zone. Every local date falls on or
 * before 31 December of its year, so the local year always names the next New Year's Eve.
 */
export function getNewYearEveDate(accommodation: Doc<'accommodations'>, now: number): string {
	return `${getIsoDateInTimeZone(now, accommodation.timeZone).slice(0, 4)}-12-31`;
}

/**
 * Sets (or with `null` resets) the New Year's Eve base rate on one batch of the owner's
 * nightly listings, then schedules the next batch. Monthly, deleted and listings whose
 * discount would price the night at zero are skipped. Existing bookings keep their prices.
 */
export async function updateOwnerNewYearPrices(
	ctx: MutationCtx,
	args: { ownerId: string; pricePerNightMinor: number | null; cursor: string | null }
): Promise<{ updated: number; isDone: boolean }> {
	const page = await ctx.db
		.query('accommodations')
		.withIndex('by_owner_id', (q) => q.eq('ownerId', args.ownerId))
		.paginate({ numItems: NEW_YEAR_PRICE_BATCH_SIZE, cursor: args.cursor });

	const now = Date.now();
	let updated = 0;

	for (const accommodation of page.page) {
		const price = args.pricePerNightMinor;
		const skip =
			accommodation.status === 'deleted' ||
			accommodation.monthlyRental !== undefined ||
			(price !== null && calculateDiscountedPrice(price, accommodation.discountBps) < 1);
		if (skip) continue;

		const date = getNewYearEveDate(accommodation, now);
		const existing = await ctx.db
			.query('accommodationDatePrices')
			.withIndex('by_accommodation_id_date', (q) =>
				q.eq('accommodationId', accommodation._id).eq('date', date)
			)
			.unique();

		if (price === null) {
			if (existing) await ctx.db.delete('accommodationDatePrices', existing._id);
		} else if (existing) {
			await ctx.db.patch('accommodationDatePrices', existing._id, { pricePerNightMinor: price });
		} else {
			await ctx.db.insert('accommodationDatePrices', {
				accommodationId: accommodation._id,
				date,
				pricePerNightMinor: price
			});
		}
		updated++;
	}

	if (!page.isDone) {
		await ctx.scheduler.runAfter(
			0,
			internal.tables.accommodationDatePrices.internalMutations.continueNewYearPrices
				.continueNewYearPrices,
			{
				ownerId: args.ownerId,
				pricePerNightMinor: args.pricePerNightMinor,
				cursor: page.continueCursor
			}
		);
	}

	return { updated, isDone: page.isDone };
}
