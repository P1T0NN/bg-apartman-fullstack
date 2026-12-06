<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';
	import { baseLocale, localizeUrl } from '@/lib/paraglide/runtime';

	// COMPONENTS
	import SvelteHead from '@/components/ui/custom-components/svelte-head/svelte-head.svelte';
	import HostCollectionHeader from '@/components/pages/(unprotected)/apartments/host-collection-header.svelte';
	import HostCollectionItem from '@/components/pages/(unprotected)/apartments/host-collection-item.svelte';

	// CONFIG
	import { UNPROTECTED_PAGE_ENDPOINTS } from '@/shared/constants/pageEndpoints.js';

	// TYPES
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const title = $derived(
		data.isBelgrade ? m['HostCollection.belgradeTitle']() : m['HostCollection.title']()
	);
	const description = $derived(
		data.isBelgrade ? m['HostCollection.belgradeDescription']() : m['HostCollection.description']()
	);
	const defaultHref = $derived(data.alternates.find(({ locale }) => locale === baseLocale)?.href);
	const leadAccommodation = $derived(data.accommodations.find(({ coverUrl }) => coverUrl));
	const jsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'ItemList',
		name: title,
		itemListElement: data.accommodations.map(({ name, _id }, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name,
			url: localizeUrl(new URL(UNPROTECTED_PAGE_ENDPOINTS.ACCOMMODATION(_id), data.canonicalHref), {
				locale: data.locale
			}).href
		}))
	});
</script>

<SvelteHead
	{title}
	{description}
	image={leadAccommodation?.coverUrl}
	noindex={data.accommodations.length === 0}
	jsonLd={data.accommodations.length ? jsonLd : undefined}
/>

<svelte:head>
	{#if data.accommodations.length}
		{#each data.alternates as { locale, href } (locale)}
			<link rel="alternate" hreflang={locale} {href} />
		{/each}
		{#if defaultHref}
			<link rel="alternate" hreflang="x-default" href={defaultHref} />
		{/if}
	{/if}
</svelte:head>

<main class="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
	<HostCollectionHeader {title} {description} />

	{#if data.accommodations.length}
		<ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.accommodations as accommodation (accommodation._id)}
				<HostCollectionItem
					{accommodation}
					prioritizeImage={accommodation._id === leadAccommodation?._id}
				/>
			{/each}
		</ul>
	{:else}
		<p class="rounded-xl border p-6 text-muted-foreground">{m['HostCollection.empty']()}</p>
	{/if}
</main>
