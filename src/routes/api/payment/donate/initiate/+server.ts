import { error, json } from '@sveltejs/kit';
import { z } from 'zod';

// CONFIG
import { DONATION_CONFIG, isValidDonationAmount } from '@/features/donations/config.js';

// UTILS
import {
	PAYMENT_CONSTANTS,
	generateOrderId,
	generatePurchaseTime,
	signPaymentData
} from '@/features/donations/raiffeisen.server.js';

import type { RequestHandler } from './$types';

const initiateDonationSchema = z.object({ amount: z.number().refine(isValidDonationAmount) });

/** Returns the signed hidden fields the browser posts to the bank gateway. */
export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json().catch(() => error(400, 'Invalid request body'));
	const parsed = initiateDonationSchema.safeParse(body);
	if (!parsed.success) {
		error(
			400,
			`Amount must be a whole number between ${DONATION_CONFIG.MIN_AMOUNT_RSD} and ${DONATION_CONFIG.MAX_AMOUNT_RSD} RSD`
		);
	}

	const { amount } = parsed.data;
	const totalAmountInPara = String(amount * 100);
	const orderId = generateOrderId();
	const purchaseTime = generatePurchaseTime();
	const signature = signPaymentData(purchaseTime, orderId, totalAmountInPara);

	return json({
		Version: PAYMENT_CONSTANTS.VERSION,
		MerchantID: PAYMENT_CONSTANTS.MERCHANT_ID,
		TerminalID: PAYMENT_CONSTANTS.TERMINAL_ID,
		TotalAmount: totalAmountInPara,
		Currency: PAYMENT_CONSTANTS.CURRENCY,
		locale: PAYMENT_CONSTANTS.LOCALE,
		PurchaseTime: purchaseTime,
		OrderID: orderId,
		Delay: PAYMENT_CONSTANTS.DELAY,
		Signature: signature,
		gatewayUrl: PAYMENT_CONSTANTS.GATEWAY_URL
	});
};
