// LIBRARIES
import { literals } from 'convex-helpers/validators';
import { ConvexError, v } from 'convex/values';

// BUILDERS
import { authenticatedMutation } from '../../../builders/convexFunctionBuilders.js';

// AUTH
import { getOwnerId } from '../../../betterAuth/helpers/requireIdentity.js';
import { completeBooking } from '../helpers/completeBooking.js';
import { checkBookingAvailability } from '../helpers/checkBookingAvailability.js';
import { syncHostBookingAggregate } from '../helpers/syncHostBookingAggregate.js';
import { bookingAdminAggregate } from '../aggregates/bookingAdminAggregate.js';

// EMAILS
import { sendBookingConfirmationEmail } from '../emails/sendBookingConfirmationEmail.js';
import { sendBookingHostCancellationEmail } from '../emails/sendBookingHostCancellationEmail.js';

// UTILS
import { calculateBookingRequestExpiry } from '../../../../shared/features/bookings/utils/calculateBookingRequestExpiry.js';

// DATA
import {
	BOOKING_STATUSES,
	BOOKING_STATUS_TRANSITIONS
} from '../../../../shared/features/bookings/data/bookingsData.js';

// TYPES
import type { BookingStatus } from '../../../../shared/features/bookings/types/bookingTypes.js';
import type { BackendErrorData } from '../../../../shared/types/types.js';

/** Host lifecycle actions: confirm or decline a request, cancel or complete a confirmed stay. */
export const updateBookingStatus = authenticatedMutation({
	rateLimit: { name: 'bookings:update-status' },
	args: {
		id: v.id('bookings'),
		status: literals(...BOOKING_STATUSES)
	},
	returns: v.null(),
	handler: async (ctx, args) => {
		const booking = await ctx.db.get('bookings', args.id);
		if (!booking || booking.hostId !== getOwnerId(ctx.identity)) {
			throw new ConvexError<BackendErrorData>({ code: 'BOOKING_NOT_FOUND' });
		}

		const allowedTransitions: readonly BookingStatus[] = BOOKING_STATUS_TRANSITIONS[booking.status];
		const isAllowedTransition = allowedTransitions.includes(args.status);
		if (!isAllowedTransition) {
			throw new ConvexError<BackendErrorData>({ code: 'INVALID_BOOKING_STATUS' });
		}
		const requestExpired =
			booking.status === 'pending' && Date.now() >= calculateBookingRequestExpiry(booking);
		if (requestExpired)
			throw new ConvexError<BackendErrorData>({ code: 'BOOKING_REQUEST_EXPIRED' });

		if (args.status === 'confirmed') {
			await checkBookingAvailability(ctx, booking);
			const accommodation = await ctx.db.get('accommodations', booking.accommodationId);
			await sendBookingConfirmationEmail(ctx, {
				bookingId: booking._id,
				booking,
				accommodationName: accommodation?.name ?? ''
			});
			await ctx.db.patch('bookings', args.id, { status: 'confirmed' });
			await syncHostBookingAggregate(ctx, { ...booking, status: 'confirmed' });
		} else if (args.status === 'completed') {
			await completeBooking(ctx, booking, getOwnerId(ctx.identity));
			return null;
		} else {
			// Inline so TypeScript narrows the status passed to the email.
			if (args.status === 'declined' || args.status === 'cancelled') {
				const accommodation = await ctx.db.get('accommodations', booking.accommodationId);
				await sendBookingHostCancellationEmail(ctx, {
					bookingId: booking._id,
					booking,
					accommodationName: accommodation?.name ?? '',
					status: args.status
				});
			}
			await ctx.db.patch('bookings', args.id, { status: args.status });
			if (booking.status === 'confirmed')
				await syncHostBookingAggregate(ctx, { ...booking, status: args.status });
		}

		await bookingAdminAggregate.replaceOrInsert(ctx, booking, { ...booking, status: args.status });
		return null;
	}
});
