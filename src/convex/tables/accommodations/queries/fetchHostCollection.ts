// LIBRARIES
import { docValidator } from 'convex/server';
import { v } from 'convex/values';

// CONVEX
import { query } from '../../../_generated/server.js';
import { accommodations } from '../schema.js';
import { resolveStoredFileUrls } from '../../../storage/r2.js';
import { getHostPayoutsEnabled } from '../../../betterAuth/helpers/getHostPayoutsEnabled.js';

// CONFIG
import { PAYMENTS_CONFIG } from '../../../../shared/features/payments/config.js';
import { isAccommodationVisible } from '../../../../shared/features/accommodations/utils/isAccommodationVisible.js';

const collectionOwnerId = 'jh75588jgmqh2bf8kywdpwfyf58gweh5';
const collectionItem = docValidator('accommodations', accommodations)
	.pick('_id', 'name', 'description', 'type', 'maxGuests')
	.extend({
		city: v.string(),
		priceMinor: v.number(),
		isMonthly: v.boolean(),
		coverUrl: v.optional(v.string())
	});

export const fetchHostCollection = query({
	args: {},
	returns: v.array(collectionItem),
	handler: async (ctx) => {
		// shortcut: read this host’s full catalog in one transaction, page backend reads if it nears Convex limits.
		const candidates = await ctx.db
			.query('accommodations')
			.withIndex('by_owner_id', (q) => q.eq('ownerId', collectionOwnerId))
			.order('desc')
			.collect();
		const payoutsEnabled =
			!PAYMENTS_CONFIG.onlinePaymentsEnabled ||
			(await getHostPayoutsEnabled(ctx, collectionOwnerId));
		const visible = candidates.filter((item) => isAccommodationVisible(item, payoutsEnabled));
		return Promise.all(
			visible.map(async (item) => {
				const [coverUrl] = await resolveStoredFileUrls(item.imageKeys.slice(0, 1));
				return {
					_id: item._id,
					name: item.name,
					description: item.description,
					type: item.type,
					city: item.address.city,
					maxGuests: item.maxGuests,
					priceMinor: item.monthlyRental?.pricePerMonthMinor ?? item.effectivePricePerNightMinor,
					isMonthly: Boolean(item.monthlyRental),
					coverUrl
				};
			})
		);
	}
});
