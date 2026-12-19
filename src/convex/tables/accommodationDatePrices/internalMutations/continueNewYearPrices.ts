// LIBRARIES
import { v } from 'convex/values';

// CONVEX
import { internalMutation } from '../../../_generated/server.js';

// HELPERS
import { updateOwnerNewYearPrices } from '../helpers/updateOwnerNewYearPrices.js';

/** Continues a host's bulk New Year's Eve price change after the first batch. */
export const continueNewYearPrices = internalMutation({
	args: {
		ownerId: v.string(),
		pricePerNightMinor: v.union(v.number(), v.null()),
		cursor: v.string()
	},
	returns: v.null(),
	handler: async (ctx, args) => {
		await updateOwnerNewYearPrices(ctx, args);
		return null;
	}
});
