/** Every signed-in member gets this discount at participating properties from the first booking. */
export const LOYALTY_MEMBER_DISCOUNT = 30;

/** Levels add services on top of the member discount; they never change the percentage. */
export const LOYALTY_LEVELS = [
	{ level: 1, stays: 2, parking: true, breakfast: 'none', spa: false },
	{ level: 2, stays: 5, parking: true, breakfast: 'up_to_two', spa: false },
	{ level: 3, stays: 8, parking: true, breakfast: 'all', spa: true }
] as const;
