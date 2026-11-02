<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// TYPES
	import type { LoyaltyTier } from '@/shared/features/loyalty/types/loyaltyTypes.js';

	let { tier }: { tier: LoyaltyTier } = $props();
</script>

<li class="flex items-center gap-4 sm:flex-col sm:items-start sm:gap-1">
	<span class="w-24 text-4xl font-semibold tracking-tight text-primary tabular-nums sm:w-auto">
		{tier.discount}%
	</span>

	<span class="text-sm text-pretty text-white/80">
		{m['HomePage.LoyaltyTierItem.threshold']({ stays: tier.stays })}
	</span>
</li>
