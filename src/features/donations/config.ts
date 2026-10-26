export const DONATION_CONFIG = {
	MIN_AMOUNT_RSD: 100,
	MAX_AMOUNT_RSD: 500_000,
	/** Gateway order ids carry this prefix so bank callbacks can tell donations apart. */
	ORDER_PREFIX: 'DON'
} as const;

export function isValidDonationAmount(amount: number): boolean {
	return (
		Number.isInteger(amount) &&
		amount >= DONATION_CONFIG.MIN_AMOUNT_RSD &&
		amount <= DONATION_CONFIG.MAX_AMOUNT_RSD
	);
}
