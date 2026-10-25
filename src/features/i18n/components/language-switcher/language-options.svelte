<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';
	import { getLocale, locales, setLocale } from '@/lib/paraglide/runtime';

	// UTILS
	import { cn } from '@/utils/utils.js';

	// TYPES
	import type { Locale } from '@/lib/paraglide/runtime';

	let { class: className }: { class?: string } = $props();

	// Each language is named in itself so people can find theirs in any locale.
	const LANGUAGE_NAMES = { sr: 'Srpski', en: 'English' } satisfies Record<Locale, string>;
	// setLocale reloads the page, so the current locale never changes while mounted.
	const currentLocale = getLocale();
	const uid = $props.id();
</script>

<div role="group" aria-labelledby={`${uid}-label`}>
	<p id={`${uid}-label`} class="px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">
		{m['I18nFeature.LanguageSwitcher.label']()}
	</p>
	{#each locales as locale (locale)}
		<button
			type="button"
			lang={locale}
			aria-pressed={locale === currentLocale}
			class={cn(className, locale === currentLocale && 'font-medium')}
			onclick={() => setLocale(locale)}
		>
			<span>{LANGUAGE_NAMES[locale]}</span>
			{#if locale === currentLocale}
				<span class="ml-auto icon-[lucide--check] size-4" aria-hidden="true"></span>
			{/if}
		</button>
	{/each}
</div>
