<script lang="ts">
	// SVELTEKIT IMPORTS
	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	// LIBRARIES
	import { useQuery } from 'convex-svelte';

	// CONVEX
	import { api } from '@convex/_generated/api';

	// COMPONENTS
	import { Badge } from '@/components/ui/badge/index.js';
	import { Button } from '@/components/ui/button/index.js';

	// CONFIG
	import { m } from '@/lib/paraglide/messages';
	import {
		PROTECTED_PAGE_ENDPOINTS,
		UNPROTECTED_PAGE_ENDPOINTS
	} from '@/shared/constants/pageEndpoints.js';

	import { PAYMENTS_CONFIG } from '@/shared/features/payments/config.js';

	// HOOKS
	import { useClock } from '@/hooks/useClock.svelte.js';

	// UTILS
	import { isAccommodationVisible } from '@/shared/features/accommodations/utils/isAccommodationVisible.js';

	// TYPES
	import type { Id } from '@convex/_generated/dataModel';
	import type { MyAccommodationSummary } from '@/shared/features/accommodations/types/accommodationTypes.js';

	let { accommodation }: { accommodation: MyAccommodationSummary } = $props();

	// SAFETY: Convex validates the untrusted route ID and checks ownership before returning status.
	const accommodationId = $derived(page.params.id as Id<'accommodations'>);
	const summary = useQuery(
		api.tables.accommodations.queries.fetchMyAccommodation.fetchMyAccommodation,
		() => ({ id: accommodationId })
	);
	const clock = useClock();
	const isPublished = $derived(
		isAccommodationVisible(
			summary.data ?? accommodation,
			page.data.currentUser?.payoutsEnabled === true,
			clock.now
		)
	);
	const requiresPayouts = $derived(
		PAYMENTS_CONFIG.onlinePaymentsEnabled && page.data.currentUser?.payoutsEnabled !== true
	);
</script>

<header class="flex flex-col gap-5">
	<a
		href={resolve('/host/my-accommodations')}
		class="flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
	>
		<span class="icon-[lucide--arrow-left] size-4" aria-hidden="true"></span>
		{m['MyAccommodationPage.MyAccommodationHeader.back']()}
	</a>

	<div class="flex flex-wrap items-center justify-between gap-4">
		<div class="flex flex-col gap-2">
			<div class="flex flex-wrap items-center gap-3">
				<h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">{accommodation.name}</h1>
				<Badge variant={isPublished ? 'secondary' : 'outline'}>
					{isPublished
						? m['MyAccommodationPage.MyAccommodationHeader.published']()
						: m['MyAccommodationPage.MyAccommodationHeader.unpublished']()}
				</Badge>
			</div>

			<p class="flex items-center gap-1.5 text-sm text-muted-foreground">
				<span class="icon-[lucide--map-pin] size-4" aria-hidden="true"></span>
				{accommodation.address.city}, {accommodation.address.country}
			</p>
		</div>

		{#if requiresPayouts}
			<Button href={`${PROTECTED_PAGE_ENDPOINTS.SETTINGS}?tab=payouts`}>
				{m['MyAccommodationPage.MyAccommodationHeader.setUpPayouts']()}
			</Button>
		{:else if isPublished}
			<Button href={UNPROTECTED_PAGE_ENDPOINTS.ACCOMMODATION(accommodation._id)}>
				<span
					class="icon-[lucide--external-link]"
					data-icon="inline-start"
					aria-hidden="true"
				></span>
				{m['MyAccommodationPage.MyAccommodationHeader.view']()}
			</Button>
		{/if}
	</div>
</header>
