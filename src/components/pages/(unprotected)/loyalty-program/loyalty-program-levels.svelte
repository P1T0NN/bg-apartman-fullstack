<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// COMPONENTS
	import LoyaltyMemberItem from '@/components/pages/(unprotected)/root/loyalty-section/loyalty-member-item.svelte';
	import LoyaltyTierItem from '@/components/pages/(unprotected)/root/loyalty-section/loyalty-tier-item.svelte';
	import Section from '@/components/ui/custom-components/section/section.svelte';

	// DATA
	import {
		LOYALTY_LEVELS,
		LOYALTY_MEMBER_DISCOUNT
	} from '@/shared/features/loyalty/data/loyaltyData.js';

	const uid = $props.id();
</script>

<Section aria-labelledby={`${uid}-title`}>
	<div class="flex flex-col gap-8">
		<div class="flex max-w-2xl flex-col gap-3">
			<h2
				id={`${uid}-title`}
				class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
			>
				{m['LoyaltyProgramPage.LoyaltyProgramLevels.title']({ discount: LOYALTY_MEMBER_DISCOUNT })}
			</h2>

			<p class="text-pretty text-muted-foreground">
				{m['LoyaltyProgramPage.LoyaltyProgramLevels.description']()}
			</p>
		</div>

		<!-- The member price comes first; levels only add services on top of it. -->
		<ul
			class="grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4"
		>
			<LoyaltyMemberItem />
			{#each LOYALTY_LEVELS as tier (tier.level)}
				<LoyaltyTierItem {tier} />
			{/each}
		</ul>

		<p class="max-w-2xl text-sm text-pretty text-muted-foreground">
			{m['BenefitsPage.BenefitsLevels.availabilityNote']()}
		</p>
	</div>
</Section>
