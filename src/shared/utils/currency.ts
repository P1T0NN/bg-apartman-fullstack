// CONFIG
import { COMPANY_DATA } from '../config.js';

// UTILS
import { toIntlLocale } from './intlLocale.js';

export function formatCurrency(
	cents: number,
	locale: string,
	currency: string = COMPANY_DATA.CURRENCY
): string {
	return new Intl.NumberFormat(toIntlLocale(locale), {
		style: 'currency',
		currency
	}).format(cents / 100);
}

export function formatCompactCurrency(
	cents: number,
	locale: string,
	currency: string = COMPANY_DATA.CURRENCY
): string {
	return new Intl.NumberFormat(toIntlLocale(locale), {
		style: 'currency',
		currency,
		notation: 'compact',
		maximumFractionDigits: 1
	}).format(cents / 100);
}
