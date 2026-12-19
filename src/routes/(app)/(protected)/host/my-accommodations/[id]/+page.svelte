<script lang="ts">
	// SVELTEKIT IMPORTS
	import { page } from '$app/state';

	// LIBRARIES
	import { useQuery } from 'convex-svelte';
	import { api } from '@convex/_generated/api';
	import { m } from '@/lib/paraglide/messages';

	// COMPONENTS
	import SvelteHead from '@/components/ui/custom-components/svelte-head/svelte-head.svelte';
	import TabsUrl from '@/components/ui/custom-components/tabs-url/tabs-url.svelte';
	import EmptyData from '@/components/ui/custom-components/empty-data/empty-data.svelte';
	import ErrorComponent from '@/components/ui/custom-components/error-component/error-component.svelte';
	import MyAccommodationHeader from '@/components/pages/(protected)/host/my-accommodation/my-accommodation-header.svelte';
	import MyAccommodationLoading from '@/components/pages/(protected)/host/my-accommodation/loading/my-accommodation-loading.svelte';
	import MyAccommodationTabListing from '@/components/pages/(protected)/host/my-accommodation/my-accommodation-tab-listing/my-accommodation-tab-listing.svelte';
	import MyAccommodationTabCalendar from '@/components/pages/(protected)/host/my-accommodation/my-accommodation-tab-calendar/my-accommodation-tab-calendar.svelte';
	import MyAccommodationTabBilling from '@/components/pages/(protected)/host/my-accommodation/my-accommodation-tab-billing/my-accommodation-tab-billing.svelte';
	import MyAccommodationTabSettings from '@/components/pages/(protected)/host/my-accommodation/my-accommodation-tab-settings/my-accommodation-tab-settings.svelte';
	import { TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

	// TYPES
	import type { Id } from '@convex/_generated/dataModel';

	// SAFETY: Convex validates the untrusted route ID and checks ownership before returning data.
	const accommodationId = $derived(page.params.id as Id<'accommodations'>);

	// The shared client refreshes the session token itself, so a stale token never reads as
	// "not found". A failed read shows an error; only a missing or foreign listing is null.
	const result = useQuery(
		api.tables.accommodations.queries.fetchMyAccommodation.fetchMyAccommodation,
		() => ({ id: accommodationId })
	);
</script>

<SvelteHead title={m['MyAccommodationPage.pageTitle']()} noindex />

<div class="mx-auto flex w-full max-w-7xl flex-col gap-6 pb-10">
	{#if result.error}
		<ErrorComponent message={m['ErrorMessages.loadFailed']()} />
	{:else if result.isLoading}
		<div role="status" aria-label={m['MyAccommodationPage.loading']()}>
			<MyAccommodationLoading />
		</div>
	{:else if result.data}
		{@const accommodation = result.data}
		<MyAccommodationHeader {accommodation} />

		<TabsUrl param="tab" defaultValue="listing" class="min-w-0 gap-7">
			<div class="min-w-0 overflow-x-auto border-b">
				<TabsList
					variant="line"
					class="h-12 w-max min-w-full justify-start gap-3 sm:w-fit sm:min-w-0 sm:gap-8"
					aria-label={m['MyAccommodationPage.MyAccommodationTabs.label']()}
				>
					<TabsTrigger value="listing">
						{m['MyAccommodationPage.MyAccommodationTabs.listing']()}
					</TabsTrigger>

					<TabsTrigger value="calendar">
						{m['MyAccommodationPage.MyAccommodationTabs.calendar']()}
					</TabsTrigger>

					<TabsTrigger value="billing">
						{m['MyAccommodationPage.MyAccommodationTabs.billing']()}
					</TabsTrigger>

					<TabsTrigger value="settings">
						{m['MyAccommodationPage.MyAccommodationTabs.settings']()}
					</TabsTrigger>
				</TabsList>
			</div>

			<TabsContent value="listing" class="data-[state=inactive]:hidden">
				<MyAccommodationTabListing />
			</TabsContent>

			<TabsContent value="calendar">
				<MyAccommodationTabCalendar {accommodation} />
			</TabsContent>

			<TabsContent value="billing">
				<MyAccommodationTabBilling />
			</TabsContent>

			<TabsContent value="settings">
				<MyAccommodationTabSettings />
			</TabsContent>
		</TabsUrl>
	{:else}
		<EmptyData
			title={m['MyAccommodationPage.notFound']()}
			description={m['MyAccommodationPage.notFoundHint']()}
		/>
	{/if}
</div>
