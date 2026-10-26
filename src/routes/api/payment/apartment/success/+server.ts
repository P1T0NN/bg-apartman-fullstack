// SVELTEKIT IMPORTS
import { redirect } from '@sveltejs/kit';

// UTILS
import { isDonationOrder } from '@/features/donations/raiffeisen.server.js';

import type { RequestHandler } from './$types';

/**
 * Bank success callback (browser POST). The path is registered with the bank, so it keeps
 * the old apartment name; it only forwards the browser to the donation result page.
 */
export const POST: RequestHandler = async ({ request }) => {
	let orderId: string | null = null;

	const contentType = request.headers.get('content-type') ?? '';
	if (contentType.includes('application/x-www-form-urlencoded')) {
		orderId = new URLSearchParams(await request.text()).get('OrderID');
	}

	if (!isDonationOrder(orderId)) redirect(303, '/');

	redirect(303, `/donate?status=success&OrderID=${encodeURIComponent(orderId ?? '')}`);
};
