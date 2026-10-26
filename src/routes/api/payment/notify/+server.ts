// UTILS
import {
	PAYMENT_CONSTANTS,
	isDonationOrder,
	verifyBankSignature,
	type BankCallbackParams
} from '@/features/donations/raiffeisen.server.js';

import type { RequestHandler } from './$types';

function buildResponse(
	params: BankCallbackParams,
	action: 'approve' | 'reverse',
	reason: string,
	forwardUrl: string
): Response {
	const body = [
		`MerchantID=${PAYMENT_CONSTANTS.MERCHANT_ID}`,
		`TerminalID=${PAYMENT_CONSTANTS.TERMINAL_ID}`,
		`OrderID=${params.OrderID}`,
		`Currency=${PAYMENT_CONSTANTS.CURRENCY}`,
		`TotalAmount=${params.TotalAmount}`,
		`XID=${params.XID}`,
		`PurchaseTime=${params.PurchaseTime}`,
		`Delay=${PAYMENT_CONSTANTS.DELAY}`,
		`Response.action=${action}`,
		`Response.reason=${reason}`,
		`Response.forwardUrl=${forwardUrl}`
	].join('\n');

	return new Response(body, {
		status: 200,
		headers: { 'Content-Type': 'text/plain' }
	});
}

/** Server-to-server bank notification: approves a signed, successful donation or reverses it. */
export const POST: RequestHandler = async ({ request, url }) => {
	const formData = await request.formData();
	const field = (name: keyof BankCallbackParams) => formData.get(name)?.toString() ?? '';

	const params: BankCallbackParams = {
		MerchantID: field('MerchantID'),
		TerminalID: field('TerminalID'),
		PurchaseTime: field('PurchaseTime'),
		OrderID: field('OrderID'),
		XID: field('XID'),
		Currency: field('Currency'),
		TotalAmount: field('TotalAmount'),
		SD: field('SD'),
		TranCode: field('TranCode'),
		ApprovalCode: field('ApprovalCode')
	};
	const signature = formData.get('Signature')?.toString() ?? '';

	const orderQuery = `OrderID=${encodeURIComponent(params.OrderID)}`;
	const failureUrl = `${url.origin}/donate?status=failure&${orderQuery}`;

	let signatureValid = false;
	try {
		signatureValid = verifyBankSignature(params, signature);
	} catch {
		// Malformed signature or missing certificate: treated as invalid below.
	}

	if (!signatureValid) return buildResponse(params, 'reverse', 'Invalid signature', failureUrl);

	if (params.TranCode !== '000') {
		return buildResponse(params, 'reverse', `Transaction declined: ${params.TranCode}`, failureUrl);
	}

	// Donations are the only gateway orders this app creates.
	if (!isDonationOrder(params.OrderID)) {
		return buildResponse(params, 'reverse', 'Unknown order', failureUrl);
	}

	return buildResponse(
		params,
		'approve',
		'ok',
		`${url.origin}/donate?status=success&${orderQuery}`
	);
};
