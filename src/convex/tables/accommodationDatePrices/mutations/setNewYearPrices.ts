// LIBRARIES
import { v } from 'convex/values';

// BUILDERS
import { authenticatedMutation } from '../../../builders/convexFunctionBuilders.js';

// AUTH
import { getOwnerId } from '../../../betterAuth/helpers/requireIdentity.js';

// HELPERS
import {
	assertValidNewYearPrice,
	updateOwnerNewYearPrices
} from '../helpers/updateOwnerNewYearPrices.js';

/**
 * Sets (or with `null` resets) the 31 December base rate on every nightly listing the
 * signed-in host owns. Large portfolios finish in scheduled batches after this returns.
 */
export const setNewYearPrices = authenticatedMutation({
	rateLimit: { name: 'accommodations:set-new-year-prices' },
	args: { pricePerNightMinor: v.union(v.number(), v.null()) },
	returns: v.object({ updated: v.number(), isDone: v.boolean() }),
	handler: async (ctx, { pricePerNightMinor }) => {
		assertValidNewYearPrice(pricePerNightMinor);
		return updateOwnerNewYearPrices(ctx, {
			ownerId: getOwnerId(ctx.identity),
			pricePerNightMinor,
			cursor: null
		});
	}
});
