<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// COMPONENTS
	import LoyaltyProgramStepsItem from './loyalty-program-steps-item.svelte';
	import Section from '@/components/ui/custom-components/section/section.svelte';

	// DATA
	import { LOYALTY_MEMBER_DISCOUNT } from '@/shared/features/loyalty/data/loyaltyData.js';

	const uid = $props.id();

	const steps = [
		{
			title: m['LoyaltyProgramPage.LoyaltyProgramSteps.accountTitle'](),
			description: m['LoyaltyProgramPage.LoyaltyProgramSteps.accountDescription']({
				discount: LOYALTY_MEMBER_DISCOUNT
			})
		},
		{
			title: m['LoyaltyProgramPage.LoyaltyProgramSteps.bookTitle'](),
			description: m['LoyaltyProgramPage.LoyaltyProgramSteps.bookDescription']()
		},
		{
			title: m['LoyaltyProgramPage.LoyaltyProgramSteps.stayTitle'](),
			description: m['LoyaltyProgramPage.LoyaltyProgramSteps.stayDescription']()
		},
		{
			title: m['LoyaltyProgramPage.LoyaltyProgramSteps.saveTitle'](),
			description: m['LoyaltyProgramPage.LoyaltyProgramSteps.saveDescription']()
		}
	];
</script>

<Section aria-labelledby={`${uid}-title`} class="bg-muted">
	<div class="flex flex-col gap-8">
		<h2 id={`${uid}-title`} class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
			{m['LoyaltyProgramPage.LoyaltyProgramSteps.title']()}
		</h2>

		<ol class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
			{#each steps as step, index (step.title)}
				<LoyaltyProgramStepsItem {...step} position={index + 1} />
			{/each}
		</ol>
	</div>
</Section>
