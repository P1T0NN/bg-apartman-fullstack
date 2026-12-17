<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// COMPONENTS
	import LoyaltyProgramActions from './loyalty-program-actions.svelte';
	import LoyaltyProgramHeroItem from './loyalty-program-hero-item.svelte';
	import Section from '@/components/ui/custom-components/section/section.svelte';
	import StaticImage from '@/components/ui/custom-components/static-image/static-image.svelte';

	// DATA
	import {
		LOYALTY_LEVELS,
		LOYALTY_MEMBER_DISCOUNT
	} from '@/shared/features/loyalty/data/loyaltyData.js';

	const uid = $props.id();

	// The member price leads; each level then names the service it adds.
	const items = [
		{
			value: m['LoyaltyProgramPage.LoyaltyProgramHero.memberValue']({
				discount: LOYALTY_MEMBER_DISCOUNT
			}),
			label: m['LoyaltyProgramPage.LoyaltyProgramHero.memberLabel']()
		},
		...LOYALTY_LEVELS.map((tier) => ({
			value: m['LoyaltyProgramPage.LoyaltyProgramHero.perk']({
				perk: tier.spa
					? m['BenefitsPage.BenefitsLevels.spa']()
					: tier.breakfast !== 'none'
						? m['BenefitsPage.BenefitsLevels.breakfast']()
						: m['BenefitsPage.BenefitsLevels.parking']()
			}),
			label: m['HomePage.LoyaltyTierItem.threshold']({ stays: tier.stays })
		}))
	];
</script>

<section
	aria-labelledby={`${uid}-title`}
	class="relative isolate overflow-hidden bg-header text-white"
>
	<StaticImage
		src="/root/opt/hero-image-1280w.webp"
		srcset="/root/opt/hero-image-640w.webp 640w, /root/opt/hero-image-960w.webp 960w, /root/opt/hero-image-1280w.webp 1280w"
		sizes="100vw"
		alt=""
		loading="eager"
		fetchpriority="high"
		class="absolute inset-0 -z-20 size-full object-cover object-bottom"
	/>

	<!-- Keeps the text side legible and lets the lit skyline show on the right -->
	<div
		class="absolute inset-0 -z-10 bg-black/65 lg:bg-transparent lg:bg-linear-to-r lg:from-black/85 lg:via-black/60 lg:to-black/10"
		aria-hidden="true"
	></div>

	<Section as="div" size="none">
		<div class="flex min-h-[calc(100svh-4rem)] max-w-3xl flex-col justify-center gap-10 py-16">
			<div class="flex flex-col gap-6">
				<p class="text-sm font-semibold tracking-wide text-primary uppercase">
					{m['LoyaltyProgramPage.LoyaltyProgramHero.eyebrow']()}
				</p>

				<h1
					id={`${uid}-title`}
					class="text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl"
				>
					{m['LoyaltyProgramPage.LoyaltyProgramHero.title']({ discount: LOYALTY_MEMBER_DISCOUNT })}
				</h1>

				<p class="max-w-xl text-base text-pretty text-white/80 sm:text-lg">
					{m['LoyaltyProgramPage.LoyaltyProgramHero.description']()}
				</p>

				<LoyaltyProgramActions />
			</div>

			<ul class="grid gap-5 border-t border-white/25 pt-6 sm:grid-cols-4">
				{#each items as item (item.value)}
					<LoyaltyProgramHeroItem {...item} />
				{/each}
			</ul>
		</div>
	</Section>
</section>
