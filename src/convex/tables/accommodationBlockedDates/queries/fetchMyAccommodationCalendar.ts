// LIBRARIES
import { ConvexError, v } from 'convex/values';

// BUILDERS
import { authenticatedQuery } from '../../../builders/convexFunctionBuilders.js';

// AUTH
import { getOwnerId } from '../../../betterAuth/helpers/requireIdentity.js';

// HELPERS
import { getAccommodationCalendar } from '../helpers/getAccommodationCalendar.js';
import { getAccommodationDatePrices } from '../../accommodationDatePrices/helpers/getAccommodationDatePrices.js';

// UTILS
import { getIsoDateInTimeZone } from '../../../../shared/features/timezone/utils/getIsoDateInTimeZone.js';

// VALIDATORS
import { calendarResult } from '../validators/accommodationBlockedDatesValidators.js';

// TYPES
import type { BackendErrorData } from '../../../../shared/types/types.js';

export const fetchMyAccommodationCalendar = authenticatedQuery({
	args: {
		accommodationId: v.id('accommodations')
	},
	returns: calendarResult.extend({
		pricing: v.optional(
			v.object({
				pricePerNightMinor: v.number(),
				discountBps: v.number(),
				weekendPricePerNightMinor: v.union(v.number(), v.null()),
				customPrices: v.record(v.string(), v.number())
			})
		)
	}),
	handler: async (ctx, { accommodationId }) => {
		const accommodation = await ctx.db.get('accommodations', accommodationId);

		if (!accommodation || accommodation.ownerId !== getOwnerId(ctx.identity)) {
			throw new ConvexError<BackendErrorData>({ code: 'FORBIDDEN' });
		}
		if (accommodation.status === 'deleted')
			throw new ConvexError<BackendErrorData>({ code: 'ACCOMMODATION_NOT_FOUND' });

		const today = getIsoDateInTimeZone(Date.now(), accommodation.timeZone);
		const [calendar, customPrices] = await Promise.all([
			getAccommodationCalendar(ctx, accommodation),
			getAccommodationDatePrices(ctx, accommodation, today)
		]);

		return {
			...calendar,
			pricing: accommodation.monthlyRental
				? undefined
				: {
						pricePerNightMinor: accommodation.pricePerNightMinor,
						discountBps: accommodation.discountBps,
						weekendPricePerNightMinor: accommodation.weekendPricePerNightMinor ?? null,
						customPrices
					}
		};
	}
});
