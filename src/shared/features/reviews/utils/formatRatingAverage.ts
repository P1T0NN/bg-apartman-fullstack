// UTILS
import { toIntlLocale } from '../../../utils/intlLocale.js';

export function formatRatingAverage(rating: number, locale: string): string {
	return new Intl.NumberFormat(toIntlLocale(locale), {
		maximumFractionDigits: 1,
		minimumFractionDigits: 1
	}).format(rating);
}
