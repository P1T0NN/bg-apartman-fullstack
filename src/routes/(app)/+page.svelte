<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// CONFIG
	import { LOYALTY_CONFIG } from '@/shared/features/loyalty/config.js';
	import { UNPROTECTED_PAGE_ENDPOINTS } from '@/shared/constants/pageEndpoints.js';

	// COMPONENTS
	import HeroSection from '@/components/pages/(unprotected)/root/hero-section.svelte';
	import FeaturedAccommodationsSection from '@/components/pages/(unprotected)/root/featured-accommodations-section/featured-accommodations-section.svelte';
	import LoyaltySection from '@/components/pages/(unprotected)/root/loyalty-section/loyalty-section.svelte';
	import TestimonialsSection from '@/components/pages/(unprotected)/root/testimonials-section.svelte';
	import NewslettersSection from '@/features/newsletters/components/newsletters-section/newsletters-section.svelte';
	import SvelteHead from '@/components/ui/custom-components/svelte-head/svelte-head.svelte';
	import Link from '@/components/ui/custom-components/link/link.svelte';
</script>

<SvelteHead
	title={m['HomePage.title']()}
	description={m['HomePage.description']()}
	suffixSiteName={false}
/>

<HeroSection />

<div class="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6">
	<Link
		href={UNPROTECTED_PAGE_ENDPOINTS.APARTMENTS}
		class="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
	>
		{m['HostCollection.link']()}
		<span class="icon-[lucide--arrow-right] size-4" aria-hidden="true"></span>
	</Link>
</div>

{#if LOYALTY_CONFIG.BOOKING_ENABLED}
	<FeaturedAccommodationsSection />
	<LoyaltySection />
{/if}

<TestimonialsSection />

<NewslettersSection />
