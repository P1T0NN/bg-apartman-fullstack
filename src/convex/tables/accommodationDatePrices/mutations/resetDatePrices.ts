// LIBRARIES
import { v } from 'convex/values';

// BUILDERS
import { authenticatedMutation } from '../../../builders/convexFunctionBuilders.js';

// HELPERS
import { calendarDateRangeArgs } from '../../accommodationBlockedDates/helpers/getOwnedCalendarRange.js';
import { updateDatePrices } from '../helpers/updateDatePrices.js';

export const resetDatePrices = authenticatedMutation({
	rateLimit: { name: 'accommodations:reset-date-prices' },
	args: calendarDateRangeArgs,
	returns: v.null(),
	handler: (ctx, args) => updateDatePrices(ctx, args, null)
});
