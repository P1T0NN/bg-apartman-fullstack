// SVELTEKIT IMPORTS
import { error } from '@sveltejs/kit';

// CONFIG
import { LOYALTY_CONFIG } from '@/shared/features/loyalty/config.js';

export function load() {
	if (!LOYALTY_CONFIG.BOOKING_ENABLED) error(404);
}
