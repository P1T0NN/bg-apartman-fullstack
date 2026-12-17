import { LOYALTY_CONFIG } from '../../../../shared/features/loyalty/config.js';
import { getLoyaltyMembership } from './getLoyaltyMembership.js';
import type { Doc } from '../../../_generated/dataModel.js';
import type { QueryCtx } from '../../../_generated/server.js';

export async function getBookingBenefitsContext(
	ctx: Pick<QueryCtx, 'db'>,
	accommodation: Doc<'accommodations'>,
	ownerId: string | undefined
) {
	const membership =
		ownerId && !accommodation.monthlyRental ? await getLoyaltyMembership(ctx, ownerId) : null;
	// Only signed-in members get the member discount; anonymous bookings keep property pricing.
	const participates =
		ownerId !== undefined &&
		LOYALTY_CONFIG.BOOKING_ENABLED &&
		accommodation.loyaltyEligible &&
		!accommodation.monthlyRental;
	return {
		level: membership?.level ?? 0,
		services: participates
			? (accommodation.loyaltyServices ?? { parking: false, breakfast: false, spa: false })
			: null,
		discountMode: participates ? LOYALTY_CONFIG.DISCOUNT_MODE : null
	};
}
