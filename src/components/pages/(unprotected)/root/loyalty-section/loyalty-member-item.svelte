<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// DATA
	import { LOYALTY_MEMBER_DISCOUNT } from '@/shared/features/loyalty/data/loyaltyData.js';
</script>

{#snippet benefit(label: string)}
	<li class="flex items-start gap-3">
		<span
			class="mt-0.5 icon-[lucide--check] size-4 shrink-0 text-primary-foreground"
			aria-hidden="true"
		></span>
		{label}
	</li>
{/snippet}

<!-- The member price comes first, so the levels read as extras on top of it. -->
<li class="flex flex-col gap-8 bg-primary p-6 text-primary-foreground sm:p-8">
	<div class="flex flex-col gap-1">
		<h3 class="text-base font-semibold">{m['HomePage.LoyaltyMemberItem.title']()}</h3>
		<p class="text-sm text-primary-foreground">{m['HomePage.LoyaltyMemberItem.threshold']()}</p>
	</div>

	<p class="flex flex-col gap-1">
		<span class="text-6xl leading-none font-semibold tracking-tight tabular-nums sm:text-7xl">
			{LOYALTY_MEMBER_DISCOUNT}%
		</span>
		<span class="text-sm text-primary-foreground">
			{m['HomePage.LoyaltyMemberItem.discount']()}
		</span>
	</p>

	<ul class="flex flex-col gap-3 border-t border-primary-foreground/20 pt-6 text-sm">
		{@render benefit(m['HomePage.LoyaltyMemberItem.free']())}
		{@render benefit(m['HomePage.LoyaltyMemberItem.firstBooking']())}
	</ul>
</li>
