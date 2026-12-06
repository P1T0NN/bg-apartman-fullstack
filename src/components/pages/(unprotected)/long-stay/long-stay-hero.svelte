<script lang="ts">
	// COMPONENTS
	import { Button } from '@/components/ui/button/index.js';
	import Section from '@/components/ui/custom-components/section/section.svelte';
	import StaticImage from '@/components/ui/custom-components/static-image/static-image.svelte';

	// CONFIG
	import { COMPANY_DATA } from '@/shared/config.js';

	// UTILS
	import { cn } from '@/utils/utils.js';

	// DATA
	import {
		LONG_STAY_LANGUAGE_LABELS,
		LONG_STAY_LANGUAGES,
		type LongStayCopy,
		type LongStayLanguage
	} from './longStayData.js';

	let { t, language }: { t: LongStayCopy; language: LongStayLanguage } = $props();

	const uid = $props.id();
	const perkIcons = [
		'icon-[lucide--wallet]',
		'icon-[lucide--id-card]',
		'icon-[lucide--calendar-range]'
	];
	const hero = '/midterm-longterm/opt/premium/premium_main';
</script>

<section
	aria-labelledby={`${uid}-title`}
	class="relative isolate overflow-hidden bg-header text-white"
>
	<StaticImage
		src={`${hero}-1280w.webp`}
		srcset={`${hero}-640w.webp 640w, ${hero}-960w.webp 960w, ${hero}-1280w.webp 1280w, ${hero}-1536w.webp 1536w`}
		sizes="100vw"
		alt=""
		loading="eager"
		fetchpriority="high"
		class="absolute inset-0 -z-20 size-full object-cover"
	/>

	<!-- Keeps the text side legible while the apartment still shows on the right -->
	<div
		class="absolute inset-0 -z-10 bg-black/65 lg:bg-transparent lg:bg-linear-to-r lg:from-black/85 lg:via-black/60 lg:to-black/10"
		aria-hidden="true"
	></div>

	<Section as="div" size="none">
		<div class="flex min-h-[calc(100svh-4rem)] max-w-3xl flex-col justify-center gap-10 py-16">
			<nav aria-label={t.language} class="flex flex-wrap gap-2">
				{#each LONG_STAY_LANGUAGES as code (code)}
					<!-- A query-only href keeps the current (possibly /en-prefixed) path. -->
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						href={`?lang=${code}`}
						hreflang={code}
						lang={code}
						data-sveltekit-noscroll
						data-sveltekit-replacestate
						aria-current={code === language ? 'true' : undefined}
						class={cn(
							'rounded-full border px-3 py-1 text-sm transition-colors',
							code === language
								? 'border-white bg-white text-black'
								: 'border-white/30 text-white/80 hover:bg-white/10 hover:text-white'
						)}
					>
						{LONG_STAY_LANGUAGE_LABELS[code]}
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/each}
			</nav>

			<div class="flex flex-col gap-6">
				<p class="text-sm font-medium tracking-wider text-primary uppercase">{t.hero.eyebrow}</p>

				<h1
					id={`${uid}-title`}
					class="text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl"
				>
					{t.hero.title}
				</h1>

				<p class="max-w-xl text-base text-pretty text-white/80 sm:text-lg">{t.hero.description}</p>

				<div class="flex flex-wrap gap-3">
					<Button href="#apartments" size="lg">{t.hero.viewApartments}</Button>

					<Button
						href={COMPANY_DATA.WHATSAPP_CONTACT_URL}
						target="_blank"
						rel="noopener noreferrer"
						variant="outline"
						size="lg"
						class="border-header-foreground/25 bg-transparent text-header-foreground hover:bg-header-foreground/10 hover:text-header-foreground"
					>
						<span class="icon-[lucide--message-circle] size-4" aria-hidden="true"></span>
						{t.hero.contact}
					</Button>
				</div>
			</div>

			<ul class="grid gap-5 border-t border-white/25 pt-6 sm:grid-cols-3">
				{#each t.perks as perk, index (perk.title)}
					<li class="flex gap-3">
						<span
							class={cn(perkIcons[index], 'mt-0.5 size-5 shrink-0 text-primary')}
							aria-hidden="true"
						></span>
						<div class="flex flex-col gap-0.5">
							<span class="font-semibold">{perk.title}</span>
							<span class="text-sm text-pretty text-white/70">{perk.text}</span>
						</div>
					</li>
				{/each}
			</ul>
		</div>
	</Section>
</section>
