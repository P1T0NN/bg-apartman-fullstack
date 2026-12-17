<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// COMPONENTS
	import FeaturedAccommodationsSection from '@/components/pages/(unprotected)/root/featured-accommodations-section/featured-accommodations-section.svelte';
	import LoyaltyProgramCta from '@/components/pages/(unprotected)/loyalty-program/loyalty-program-cta.svelte';
	import LoyaltyProgramFaq from '@/components/pages/(unprotected)/loyalty-program/loyalty-program-faq.svelte';
	import LoyaltyProgramHero from '@/components/pages/(unprotected)/loyalty-program/loyalty-program-hero.svelte';
	import LoyaltyProgramLevels from '@/components/pages/(unprotected)/loyalty-program/loyalty-program-levels.svelte';
	import LoyaltyProgramSteps from '@/components/pages/(unprotected)/loyalty-program/loyalty-program-steps.svelte';
	import SvelteHead from '@/components/ui/custom-components/svelte-head/svelte-head.svelte';

	// DATA
	import { LOYALTY_MEMBER_DISCOUNT } from '@/shared/features/loyalty/data/loyaltyData.js';
</script>

<SvelteHead
	title={m['LoyaltyProgramPage.pageTitle']()}
	description={m['LoyaltyProgramPage.description']({ discount: LOYALTY_MEMBER_DISCOUNT })}
/>

<LoyaltyProgramHero />
<LoyaltyProgramLevels />
<LoyaltyProgramSteps />
<FeaturedAccommodationsSection />
<LoyaltyProgramFaq />
<LoyaltyProgramCta />
