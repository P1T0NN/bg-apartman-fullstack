<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// COMPONENTS
	import LoyaltyTierItem from '@/components/pages/(unprotected)/root/loyalty-section/loyalty-tier-item.svelte';
	import Section from '@/components/ui/custom-components/section/section.svelte';

	// DATA
	import { LOYALTY_LEVELS } from '@/shared/features/loyalty/data/loyaltyData.js';

	const uid = $props.id();
</script>

<Section aria-labelledby={`${uid}-title`}>
	<div class="flex flex-col gap-8">
		<div class="flex max-w-2xl flex-col gap-3">
			<h2
				id={`${uid}-title`}
				class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
			>
				{m['LoyaltyProgramPage.LoyaltyProgramLevels.title']()}
			</h2>

			<p class="text-pretty text-muted-foreground">
				{m['LoyaltyProgramPage.LoyaltyProgramLevels.description']()}
			</p>
		</div>

		<ul
			class="grid divide-y divide-border overflow-hidden rounded-3xl border border-border md:grid-cols-3 md:divide-x md:divide-y-0"
		>
			{#each LOYALTY_LEVELS as tier, index (tier.level)}
				<LoyaltyTierItem {tier} featured={index === LOYALTY_LEVELS.length - 1} />
			{/each}
		</ul>

		<p class="max-w-2xl text-sm text-pretty text-muted-foreground">
			{m['BenefitsPage.BenefitsLevels.availabilityNote']()}
		</p>
	</div>
</Section>
