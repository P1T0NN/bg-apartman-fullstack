// @vitest-environment node
import crypto from 'node:crypto';
import { expect, test, vi } from 'vitest';

// The merchant key signs outgoing requests; its public half stands in for the bank certificate.
const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const env = {
	RAIFFEISEN_MERCHANT_ID: 'M1',
	RAIFFEISEN_TERMINAL_ID: 'T1',
	// Escaped newlines, as hosting dashboards often store them.
	RAIFFEISEN_PRIVATE_KEY: privateKey
		.export({ type: 'pkcs8', format: 'pem' })
		.toString()
		.replace(/\n/g, '\\n'),
	RAIFFEISEN_BANK_CERTIFICATE: publicKey.export({ type: 'spki', format: 'pem' }).toString()
};

// SvelteKit's virtual environment module does not exist in Vitest.
// oxlint-disable-next-line anti-slop/no-module-mocking
vi.mock('$env/dynamic/private', () => ({ env }));

const { generateOrderId, isDonationOrder, signPaymentData, verifyBankSignature } =
	await import('@/features/donations/raiffeisen.server.js');
const { isValidDonationAmount } = await import('@/features/donations/config.js');

test('order ids fit the gateway limit and are recognised as donations', () => {
	const orderId = generateOrderId();
	expect(orderId.length).toBeLessThanOrEqual(16);
	expect(isDonationOrder(orderId)).toBe(true);
	expect(isDonationOrder('APT123')).toBe(false);
	expect(isDonationOrder(null)).toBe(false);
});

test('outgoing signature uses the documented field order and verifies with the key pair', () => {
	const signature = signPaymentData('261026120000', 'DON1', '500000');
	const expected = 'M1;T1;261026120000;DON1,1;941;500000;;';
	expect(
		crypto.verify('sha1', Buffer.from(expected), publicKey, Buffer.from(signature, 'base64'))
	).toBe(true);
});

test('bank callbacks verify only when every signed field is unchanged', () => {
	const params = {
		MerchantID: 'M1',
		TerminalID: 'T1',
		PurchaseTime: '261026120000',
		OrderID: 'DON1',
		XID: 'X1',
		Currency: '941',
		TotalAmount: '500000',
		SD: '',
		TranCode: '000',
		ApprovalCode: 'A1'
	};
	const data = Object.values(params).join(';') + ';';
	const signature = crypto.sign('sha1', Buffer.from(data), privateKey).toString('base64');

	expect(verifyBankSignature(params, signature)).toBe(true);
	expect(verifyBankSignature({ ...params, TranCode: '105' }, signature)).toBe(false);
	expect(verifyBankSignature({ ...params, TotalAmount: '100' }, signature)).toBe(false);
});

test('donation amounts are whole RSD within the allowed range', () => {
	expect(isValidDonationAmount(100)).toBe(true);
	expect(isValidDonationAmount(500_000)).toBe(true);
	expect(isValidDonationAmount(99)).toBe(false);
	expect(isValidDonationAmount(500_001)).toBe(false);
	expect(isValidDonationAmount(150.5)).toBe(false);
});
