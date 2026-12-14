<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';
	import { getLocale } from '@/lib/paraglide/runtime';

	// UTILS
	import { getNightlyPricing } from '@/shared/features/bookings/utils/calculateStayPricing.js';
	import { formatCurrency } from '@/shared/utils/currency.js';

	// TYPES
	import type { NightlyPricing } from '@/shared/features/loyalty/types/loyaltyTypes.js';
	import type { DateValue } from '@internationalized/date';

	let { date, pricing }: { date: DateValue; pricing: NightlyPricing } = $props();
	const nightly = $derived(getNightlyPricing(pricing, date.toString()));
</script>

<span
	class="flex items-center gap-1 text-[10px] tabular-nums sm:text-sm {nightly.custom
		? 'font-medium text-primary'
		: 'text-muted-foreground'}"
>
	{#if nightly.custom}
		<span class="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true"></span>
		<span class="sr-only">
			{m['MyAccommodationPage.MyAccommodationTabCalendar.customPrice']()}:
		</span>
	{/if}
	{formatCurrency(nightly.effectivePricePerNightMinor, getLocale())}
</span>
