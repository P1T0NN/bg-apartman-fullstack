<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// CONFIG
	import { UNPROTECTED_PAGE_ENDPOINTS } from '@/shared/constants/pageEndpoints.js';

	// COMPONENTS
	import Link from '@/components/ui/custom-components/link/link.svelte';
	import Plural from '@/components/ui/custom-components/plural/plural.svelte';
	import Price from '@/components/ui/custom-components/price/price.svelte';

	// TYPES
	import type { FunctionReturnType } from 'convex/server';
	import type { api } from '@convex/_generated/api';

	type Accommodation = FunctionReturnType<
		typeof api.tables.accommodations.queries.fetchHostCollection.fetchHostCollection
	>[number];

	let {
		accommodation,
		prioritizeImage
	}: { accommodation: Accommodation; prioritizeImage: boolean } = $props();
</script>

<li class="overflow-hidden rounded-xl border bg-card text-card-foreground">
	<article>
		{#if accommodation.coverUrl}
			<img
				src={accommodation.coverUrl}
				alt={accommodation.name}
				class="aspect-[4/3] w-full object-cover"
				loading={prioritizeImage ? undefined : 'lazy'}
				fetchpriority={prioritizeImage ? 'high' : undefined}
				width="480"
				height="360"
			/>
		{/if}
		<div class="grid gap-2 p-4">
			<p class="text-sm text-muted-foreground">
				{m[`AddAccommodationPage.AddAccommodationFormBasicInfo.${accommodation.type}`]()}
				&middot;
				{accommodation.city === 'Belgrade' ? m['HostCollection.belgrade']() : accommodation.city}
			</p>
			<h2 class="text-lg font-semibold wrap-anywhere">
				<Link
					href={UNPROTECTED_PAGE_ENDPOINTS.ACCOMMODATION(accommodation._id)}
					class="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
				>
					{accommodation.name}
				</Link>
			</h2>
			<p class="line-clamp-3 text-sm text-muted-foreground">{accommodation.description}</p>
			<p class="text-sm text-muted-foreground">
				<Plural
					count={accommodation.maxGuests}
					forms={{
						one: m['AccommodationsFeature.AccommodationCard.guest'](),
						other: m['AccommodationsFeature.AccommodationCard.guests']()
					}}
				/>
			</p>
			<p class="text-sm">
				{#if !accommodation.isMonthly}{m['AccommodationsFeature.Pricing.from']()}&nbsp;{/if}
				<strong class="font-semibold"><Price value={accommodation.priceMinor} /></strong>
				{accommodation.isMonthly
					? m['AddAccommodationPage.MidTermRental.perMonth']()
					: m['AccommodationsFeature.AccommodationCard.night']()}
			</p>
		</div>
	</article>
</li>
