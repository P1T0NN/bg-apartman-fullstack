// LIBRARIES
import { ConvexError, v } from 'convex/values';

// AUTH
import { getOwnerId } from '../../../betterAuth/helpers/requireIdentity.js';

// CONFIG
import { ACCOMMODATION_CONFIG } from '../../../../shared/features/accommodations/config.js';

// UTILS
import { DAY_IN_MS, parseIsoDate } from '../../../../shared/utils/date.js';
import { getIsoDateInTimeZone } from '../../../../shared/features/timezone/utils/getIsoDateInTimeZone.js';

// TYPES
import type { MutationCtx } from '../../../_generated/server.js';
import type { Id } from '../../../_generated/dataModel.js';
import type { UserIdentity } from 'convex/server';
import type { BackendErrorData } from '../../../../shared/types/types.js';

export const calendarDateRangeArgs = {
	accommodationId: v.id('accommodations'),
	startDate: v.string(),
	lastDate: v.string()
};

/** Host calendar edits: the owner's live listing and 1-30 inclusive dates from property-local today. */
export async function getOwnedCalendarRange(
	ctx: MutationCtx & { identity: UserIdentity },
	args: { accommodationId: Id<'accommodations'>; startDate: string; lastDate: string }
) {
	const accommodation = await ctx.db.get('accommodations', args.accommodationId);
	if (!accommodation || accommodation.ownerId !== getOwnerId(ctx.identity))
		throw new ConvexError<BackendErrorData>({ code: 'FORBIDDEN' });
	if (accommodation.status === 'deleted')
		throw new ConvexError<BackendErrorData>({ code: 'ACCOMMODATION_NOT_FOUND' });
	const start = parseIsoDate(args.startDate);
	const last = parseIsoDate(args.lastDate);
	const count =
		start && last
			? (Date.parse(last.toString()) - Date.parse(start.toString())) / DAY_IN_MS + 1
			: 0;
	const invalid =
		!start ||
		!last ||
		count < 1 ||
		count > ACCOMMODATION_CONFIG.MAX_BLOCKED_DATES_PER_OPERATION ||
		args.startDate < getIsoDateInTimeZone(Date.now(), accommodation.timeZone);
	if (invalid || !start || !last)
		throw new ConvexError<BackendErrorData>({ code: 'INVALID_BLOCKED_DATE_RANGE' });
	return { accommodation, start, last };
}
