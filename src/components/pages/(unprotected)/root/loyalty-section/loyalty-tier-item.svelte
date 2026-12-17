<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// DATA
	import { LOYALTY_MEMBER_DISCOUNT } from '@/shared/features/loyalty/data/loyaltyData.js';

	// TYPES
	import type { LoyaltyTier } from '@/shared/features/loyalty/types/loyaltyTypes.js';

	let { tier }: { tier: LoyaltyTier } = $props();
</script>

{#snippet benefit(icon: string, label: string)}
	<li class="flex items-start gap-3">
		<span class="{icon} mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true"></span>
		{label}
	</li>
{/snippet}

<li class="flex flex-col gap-8 bg-background p-6 text-foreground sm:p-8">
	<div class="flex flex-col gap-1">
		<h3 class="text-base font-semibold">
			{m['HomePage.LoyaltyTierItem.level']({ level: tier.level })}
		</h3>

		<p class="text-sm text-muted-foreground">
			{m['HomePage.LoyaltyTierItem.threshold']({ stays: tier.stays })}
		</p>
	</div>

	<div class="flex flex-col gap-3 text-sm">
		<p class="text-muted-foreground">
			{m['HomePage.LoyaltyTierItem.plus']({ discount: LOYALTY_MEMBER_DISCOUNT })}
		</p>

		<ul class="flex flex-col gap-3 font-medium">
			{#if tier.parking}
				{@render benefit('icon-[lucide--car-front]', m['LoyaltyFeature.BookingBenefits.parking']())}
			{/if}

			{#if tier.breakfast !== 'none'}
				{@render benefit(
					'icon-[lucide--coffee]',
					tier.breakfast === 'all'
						? m['LoyaltyFeature.BookingBenefits.breakfastAll']()
						: m['LoyaltyFeature.BookingBenefits.breakfastTwo']()
				)}
			{/if}

			{#if tier.spa}
				{@render benefit('icon-[lucide--waves]', m['LoyaltyFeature.BookingBenefits.spa']())}
			{/if}
		</ul>
	</div>
</li>
