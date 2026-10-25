/** Bare "sr" formats dates, currency and country names in Cyrillic; the UI is written in Latin. */
export function toIntlLocale(locale: string): string {
	return locale === 'sr' ? 'sr-Latn' : locale;
}
