// LIBRARIES
import crypto from 'node:crypto';
import { env } from '$env/dynamic/private';

// CONFIG
import { DONATION_CONFIG } from './config.js';

/** Raiffeisen (UPC e-commerce) gateway constants; ids and URL come from the merchant agreement. */
export const PAYMENT_CONSTANTS = {
	get MERCHANT_ID() {
		return env.RAIFFEISEN_MERCHANT_ID;
	},
	get TERMINAL_ID() {
		return env.RAIFFEISEN_TERMINAL_ID;
	},
	get GATEWAY_URL() {
		return env.RAIFFEISEN_GATEWAY_URL;
	},
	CURRENCY: '941', // RSD
	VERSION: '1',
	LOCALE: 'sr',
	DELAY: '1' // preauthorization
};

export type BankCallbackParams = {
	MerchantID: string;
	TerminalID: string;
	PurchaseTime: string;
	OrderID: string;
	XID: string;
	Currency: string;
	TotalAmount: string;
	SD: string;
	TranCode: string;
	ApprovalCode: string;
};

// Hosting dashboards often store multi-line PEM values with escaped newlines.
function readPem(name: 'RAIFFEISEN_PRIVATE_KEY' | 'RAIFFEISEN_BANK_CERTIFICATE'): string {
	const value = env[name];
	if (!value) throw new Error(`${name} not configured`);
	return value.replace(/\\n/g, '\n');
}

/** PurchaseTime in the gateway's yyMMddHHmmss format. */
export function generatePurchaseTime(): string {
	const now = new Date();
	const yy = String(now.getFullYear()).slice(2);
	const MM = String(now.getMonth() + 1).padStart(2, '0');
	const dd = String(now.getDate()).padStart(2, '0');
	const HH = String(now.getHours()).padStart(2, '0');
	const mm = String(now.getMinutes()).padStart(2, '0');
	const ss = String(now.getSeconds()).padStart(2, '0');
	return `${yy}${MM}${dd}${HH}${mm}${ss}`;
}

/** Unique OrderID; the gateway allows at most 16 characters. */
export function generateOrderId(): string {
	const ts = Date.now().toString(36).toUpperCase();
	const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
	return `${DONATION_CONFIG.ORDER_PREFIX}${ts}${rand}`.slice(0, 16);
}

/** Signs an outgoing request: MerchantID;TerminalID;PurchaseTime;OrderID,1;Currency;TotalAmount;; (SHA1 + RSA, base64). */
export function signPaymentData(
	purchaseTime: string,
	orderId: string,
	totalAmount: string
): string {
	const { MERCHANT_ID, TERMINAL_ID, CURRENCY } = PAYMENT_CONSTANTS;
	const dataString = `${MERCHANT_ID};${TERMINAL_ID};${purchaseTime};${orderId},1;${CURRENCY};${totalAmount};;`;

	const sign = crypto.createSign('SHA1');
	sign.update(dataString);
	sign.end();
	return sign.sign(readPem('RAIFFEISEN_PRIVATE_KEY'), 'base64');
}

/** Verifies a bank callback against the bank's public certificate. */
export function verifyBankSignature(params: BankCallbackParams, signature: string): boolean {
	const dataString = `${params.MerchantID};${params.TerminalID};${params.PurchaseTime};${params.OrderID};${params.XID};${params.Currency};${params.TotalAmount};${params.SD};${params.TranCode};${params.ApprovalCode};`;

	const verify = crypto.createVerify('SHA1');
	verify.update(dataString);
	verify.end();
	return verify.verify(readPem('RAIFFEISEN_BANK_CERTIFICATE'), signature, 'base64');
}

export function isDonationOrder(orderId: string | null | undefined): boolean {
	return orderId?.startsWith(DONATION_CONFIG.ORDER_PREFIX) ?? false;
}
