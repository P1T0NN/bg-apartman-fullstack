// LIBRARIES
import { v } from 'convex/values';

// BUILDERS
import { authenticatedMutation } from '../../../builders/convexFunctionBuilders.js';

// HELPERS
import { calendarDateRangeArgs } from '../../accommodationBlockedDates/helpers/getOwnedCalendarRange.js';
import { updateDatePrices } from '../helpers/updateDatePrices.js';

export const setDatePrices = authenticatedMutation({
	rateLimit: { name: 'accommodations:set-date-prices' },
	args: { ...calendarDateRangeArgs, pricePerNightMinor: v.number() },
	returns: v.null(),
	handler: (ctx, { pricePerNightMinor, ...range }) =>
		updateDatePrices(ctx, range, pricePerNightMinor)
});
