// SVELTEKIT IMPORTS
import { redirect } from '@sveltejs/kit';

// CONFIG
import { PROTECTED_PAGE_ENDPOINTS } from '@/shared/constants/pageEndpoints.js';
import { PAYMENTS_CONFIG } from '@/shared/features/payments/config.js';

// TYPES
import type { PageLoad } from './$types';

// Must match the tab values rendered by +page.svelte.
const SETTINGS_TABS = [
	'profile',
	'security',
	...(PAYMENTS_CONFIG.onlinePaymentsEnabled ? ['payouts'] : []),
	'danger'
];

export const load: PageLoad = ({ url }) => {
	const tab = url.searchParams.get('tab');
	// Old or hand-edited links (e.g. ?tab=payouts while payouts are hidden) open Profile.
	if (tab !== null && !SETTINGS_TABS.includes(tab))
		redirect(307, PROTECTED_PAGE_ENDPOINTS.SETTINGS);
};
