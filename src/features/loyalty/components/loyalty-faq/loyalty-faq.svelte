<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// DATA
	import { LOYALTY_MEMBER_DISCOUNT } from '@/shared/features/loyalty/data/loyaltyData.js';

	const faqs = [
		{
			question: m['HomePage.LoyaltySection.accountQuestion'](),
			answer: m['HomePage.LoyaltySection.account']({ discount: LOYALTY_MEMBER_DISCOUNT })
		},
		{
			question: m['HomePage.LoyaltySection.availabilityQuestion'](),
			answer: m['HomePage.LoyaltySection.availability']()
		},
		{
			question: m['HomePage.LoyaltySection.qualifyingQuestion'](),
			answer: m['HomePage.LoyaltySection.qualifying']()
		},
		{
			question: m['HomePage.LoyaltySection.futureBookingsQuestion'](),
			answer: m['HomePage.LoyaltySection.futureBookings']()
		},
		{
			question: m['HomePage.LoyaltySection.discountsQuestion'](),
			answer: m['HomePage.LoyaltySection.discounts']({ discount: LOYALTY_MEMBER_DISCOUNT })
		}
	];
</script>

<!-- Inherits its text color, so it works on both light and dark bands. -->
<div class="divide-y divide-current/15 border-y border-current/15">
	{#each faqs as faq (faq.question)}
		<details class="group py-5">
			<summary
				class="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md font-medium focus-visible:ring-3 focus-visible:ring-ring/70 focus-visible:outline-none [&::-webkit-details-marker]:hidden"
			>
				{faq.question}
				<span
					class="icon-[lucide--chevron-down] size-4 shrink-0 opacity-75 transition-transform group-open:rotate-180"
					aria-hidden="true"
				></span>
			</summary>

			<p class="mt-3 max-w-prose text-sm leading-6 text-pretty opacity-75">
				{faq.answer}
			</p>
		</details>
	{/each}
</div>
