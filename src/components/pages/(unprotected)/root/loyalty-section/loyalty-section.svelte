<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// COMPONENTS
	import Section from '@/components/ui/custom-components/section/section.svelte';
	import LoyaltyFaq from '@/features/loyalty/components/loyalty-faq/loyalty-faq.svelte';
	import LoyaltyMemberItem from './loyalty-member-item.svelte';
	import LoyaltyTierItem from './loyalty-tier-item.svelte';

	// DATA
	import {
		LOYALTY_LEVELS,
		LOYALTY_MEMBER_DISCOUNT
	} from '@/shared/features/loyalty/data/loyaltyData.js';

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
				{m['HomePage.LoyaltySection.title']({ discount: LOYALTY_MEMBER_DISCOUNT })}
			</h2>

			<p class="text-base text-pretty text-header-foreground/75 sm:text-lg">
				{m['HomePage.LoyaltySection.description']({
					discount: LOYALTY_MEMBER_DISCOUNT,
					stays: LOYALTY_LEVELS[0].stays
				})}
			</p>
		</div>

		<!-- One panel: the amber member price first, then each level's extra perks. -->
		<ul
			class="grid gap-px overflow-hidden rounded-3xl border border-header-foreground/20 bg-header-foreground/20 sm:grid-cols-2 lg:grid-cols-4"
		>
			<LoyaltyMemberItem />
			{#each LOYALTY_LEVELS as tier (tier.level)}
				<LoyaltyTierItem {tier} />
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
