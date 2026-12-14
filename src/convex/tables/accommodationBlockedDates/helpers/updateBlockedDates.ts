// LIBRARIES
import { ConvexError } from 'convex/values';

// HELPERS
import { getBookingAvailabilityCandidates } from '../../bookings/helpers/getBookingAvailabilityCandidates.js';
import { getOwnedCalendarRange } from './getOwnedCalendarRange.js';

// UTILS
import { getZonedTimestamp } from '../../../../shared/features/timezone/utils/getZonedTimestamp.js';
import { calculateBookingRequestExpiry } from '../../../../shared/features/bookings/utils/calculateBookingRequestExpiry.js';

// TYPES
import type { MutationCtx } from '../../../_generated/server.js';
import type { Id } from '../../../_generated/dataModel.js';
import type { UserIdentity } from 'convex/server';
import type { BackendErrorData } from '../../../../shared/types/types.js';

/** Inclusive host dates. Authorize, validate, check reservations and write atomically. */
export async function updateBlockedDates(
	ctx: MutationCtx & { identity: UserIdentity },
	args: { accommodationId: Id<'accommodations'>; startDate: string; lastDate: string },
	blocked: boolean
) {
	const { accommodation, start, last } = await getOwnedCalendarRange(ctx, args);
	const endDate = last.add({ days: 1 }).toString();
	let pendingRequests = 0;
	if (blocked) {
		let startAt: number;
		let endAt: number;
		try {
			startAt = getZonedTimestamp(
				args.startDate,
				accommodation.checkInStart,
				accommodation.timeZone
			);
			endAt = getZonedTimestamp(endDate, accommodation.checkOut, accommodation.timeZone);
		} catch {
			throw new ConvexError<BackendErrorData>({ code: 'BOOKING_TERMS_UNAVAILABLE' });
		}
		const candidates = await getBookingAvailabilityCandidates(ctx, args.accommodationId, startAt);
		const conflict = candidates.some((booking) => booking.cancellationTerms.checkInAt < endAt);
		if (conflict)
			throw new ConvexError<BackendErrorData>({ code: 'BLOCKED_DATES_BOOKING_CONFLICT' });
		const requests = await getBookingAvailabilityCandidates(
			ctx,
			args.accommodationId,
			startAt,
			'pending'
		);
		pendingRequests = requests.filter(
			(booking) =>
				booking.cancellationTerms.checkInAt < endAt &&
				Date.now() < calculateBookingRequestExpiry(booking)
		).length;
	}
	// At most 30 rows under the one-row-per-night invariant. No nonunique bulk inserts.
	for (let date = start; date.compare(last) <= 0; date = date.add({ days: 1 })) {
		const iso = date.toString();
		const existing = await ctx.db
			.query('accommodationBlockedDates')
			.withIndex('by_accommodation_id_date', (q) =>
				q.eq('accommodationId', args.accommodationId).eq('date', iso)
			)
			.unique();
		if (blocked && !existing)
			await ctx.db.insert('accommodationBlockedDates', {
				accommodationId: args.accommodationId,
				date: iso
			});
		else if (!blocked && existing) await ctx.db.delete('accommodationBlockedDates', existing._id);
	}
	return { pendingRequests };
}
