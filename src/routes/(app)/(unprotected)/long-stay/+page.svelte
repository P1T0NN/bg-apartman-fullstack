<script lang="ts">
	// SVELTEKIT IMPORTS
	import { page } from '$app/state';

	// LIBRARIES
	import { getLocale } from '@/lib/paraglide/runtime';

	// COMPONENTS
	import LongStayApartments from '@/components/pages/(unprotected)/long-stay/long-stay-apartments.svelte';
	import LongStayCta from '@/components/pages/(unprotected)/long-stay/long-stay-cta.svelte';
	import LongStayHero from '@/components/pages/(unprotected)/long-stay/long-stay-hero.svelte';
	import LongStayIncluded from '@/components/pages/(unprotected)/long-stay/long-stay-included.svelte';
	import SvelteHead from '@/components/ui/custom-components/svelte-head/svelte-head.svelte';

	// DATA
	import {
		LONG_STAY_COPY,
		LONG_STAY_LANGUAGES,
		type LongStayLanguage
	} from '@/components/pages/(unprotected)/long-stay/longStayData.js';

	// `?lang=` lets the host share a ru/tr/zh link the site-wide sr/en locale cannot serve.
	const language = $derived.by((): LongStayLanguage => {
		const requested = page.url.searchParams.get('lang');
		return LONG_STAY_LANGUAGES.find((code) => code === requested) ?? getLocale();
	});
	const t = $derived(LONG_STAY_COPY[language]);
</script>

<SvelteHead title={t.metaTitle} description={t.metaDescription} />

<div lang={language}>
	<LongStayHero {t} {language} />
	<LongStayApartments {t} {language} />
	<LongStayIncluded {t} />
	<LongStayCta {t} />
</div>
