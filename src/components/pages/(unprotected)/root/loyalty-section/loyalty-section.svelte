<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// COMPONENTS
	import Section from '@/components/ui/custom-components/section/section.svelte';
	import LoyaltyFaq from '@/features/loyalty/components/loyalty-faq/loyalty-faq.svelte';
	import LoyaltyTierItem from './loyalty-tier-item.svelte';

	// DATA
	import { LOYALTY_LEVELS } from '@/shared/features/loyalty/data/loyaltyData.js';

	const uid = $props.id();
</script>

<Section
	id="loyalty"
	aria-labelledby={`${uid}-title`}
	class="scroll-mt-24 bg-header text-header-foreground"
>
	<div class="flex flex-col gap-10 sm:gap-12">
		<div class="flex max-w-2xl flex-col gap-3">
			<h2
				id={`${uid}-title`}
				class="text-3xl font-semibold tracking-tight text-balance sm:text-5xl"
			>
				{m['HomePage.LoyaltySection.title']()}
			</h2>

			<p class="text-base text-pretty text-header-foreground/75 sm:text-lg">
				{m['HomePage.LoyaltySection.description']({ stays: LOYALTY_LEVELS[0].stays })}
			</p>
		</div>

		<!-- One panel, three steps. The amber final step highlights the top reward. -->
		<ul
			class="grid divide-y divide-header-foreground/20 overflow-hidden rounded-3xl border border-header-foreground/20 md:grid-cols-3 md:divide-x md:divide-y-0"
		>
			{#each LOYALTY_LEVELS as tier, index (tier.level)}
				<LoyaltyTierItem {tier} featured={index === LOYALTY_LEVELS.length - 1} />
			{/each}
		</ul>

		<div class="grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16">
			<h3 class="text-xl font-semibold tracking-tight">
				{m['HomePage.LoyaltySection.faqTitle']()}
			</h3>

			<LoyaltyFaq />
		</div>
	</div>
</Section>
