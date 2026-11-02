<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// COMPONENTS
	import LoyaltyFaq from '@/features/loyalty/components/loyalty-faq/loyalty-faq.svelte';
	import Section from '@/components/ui/custom-components/section/section.svelte';

	const uid = $props.id();
</script>

<Section aria-labelledby={`${uid}-title`} class="bg-muted">
	<div class="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
		<h2 id={`${uid}-title`} class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
			{m['HomePage.LoyaltySection.faqTitle']()}
		</h2>

		<LoyaltyFaq />
	</div>
</Section>
