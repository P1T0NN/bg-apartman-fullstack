<script lang="ts">
	// SVELTEKIT IMPORTS
	import { asset } from '$app/paths';

	// COMPONENTS
	import { Button } from '@/components/ui/button/index.js';
	import ImageGalleryBig from '@/components/ui/custom-components/image-gallery/image-gallery-big.svelte';
	import NativeDialog from '@/components/ui/native-components/native-dialog/native-dialog.svelte';
	import StaticImage from '@/components/ui/custom-components/static-image/static-image.svelte';

	// CONFIG
	import { COMPANY_DATA } from '@/shared/config.js';

	// DATA
	import {
		formatMonthlyPrice,
		imageSrc,
		imageSrcset,
		type LongStayCopy,
		type LongStayLanguage,
		type LongStayUnit
	} from './longStayData.js';

	let { unit, t, language }: { unit: LongStayUnit; t: LongStayCopy; language: LongStayLanguage } =
		$props();

	const uid = $props.id();
	const name = $derived(t.units[unit.key]);
	const price = $derived(formatMonthlyPrice(unit.price, language));
	const isPremium = $derived(unit.key === 'premium');
	const galleryImages = $derived(unit.images.map((image) => asset(imageSrc(image))));
	const whatsappHref = $derived(
		`${COMPANY_DATA.WHATSAPP_CONTACT_URL}?text=${encodeURIComponent(t.apartments.askMessage(name))}`
	);
</script>

{#snippet priceLine()}
	<p class="flex flex-wrap items-baseline gap-x-1.5">
		<span class="text-sm text-muted-foreground">{t.apartments.from}</span>
		<span class="text-2xl font-semibold tracking-tight tabular-nums">{price}</span>
		<span class="text-sm text-muted-foreground">{t.apartments.perMonth}</span>
	</p>
{/snippet}

<li>
	<NativeDialog aria-labelledby={`${uid}-dialog-title`} class="max-w-2xl p-4 sm:p-6">
		{#snippet trigger({ id })}
			<button
				type="button"
				commandfor={id}
				command="show-modal"
				class="group flex w-full cursor-pointer flex-col gap-4 rounded-3xl text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:outline-none"
			>
				<div class="relative w-full overflow-hidden rounded-3xl bg-muted">
					<StaticImage
						src={imageSrc(unit.images[0])}
						srcset={imageSrcset(unit.images[0])}
						sizes="(min-width: 1152px) 540px, (min-width: 640px) 50vw, 100vw"
						alt={name}
						loading="lazy"
						decoding="async"
						class="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
					/>

					<span
						class="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-sm font-medium shadow-sm"
					>
						<span class="icon-[lucide--images] size-4" aria-hidden="true"></span>
						{t.apartments.viewPhotos}
					</span>

					{#if isPremium}
						<span
							class="absolute top-3 left-3 rounded-full bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground shadow-sm"
						>
							{t.premiumExtras}
						</span>
					{/if}
				</div>

				<div class="flex flex-col gap-1 px-1">
					<h3 class="text-lg font-semibold text-balance">{name}</h3>
					{@render priceLine()}
				</div>
			</button>
		{/snippet}

		{#snippet children({ id })}
			<div class="mb-4 flex items-start justify-between gap-4">
				<div class="flex flex-col gap-1">
					<h2 id={`${uid}-dialog-title`} class="text-lg font-semibold">{name}</h2>
					{@render priceLine()}
				</div>

				<Button variant="outline" commandfor={id} command="close">{t.apartments.close}</Button>
			</div>

			<ImageGalleryBig images={galleryImages} alt={name} />

			<div class="mt-6 flex flex-col gap-4">
				<ul class="grid gap-2 text-sm">
					{#each isPremium ? [...t.included.items, t.premiumExtras] : t.included.items as item (item)}
						<li class="flex items-center gap-2">
							<span
								class="icon-[lucide--check] size-4 shrink-0 text-primary"
								aria-hidden="true"
							></span>
							{item}
						</li>
					{/each}
				</ul>

				<Button href={whatsappHref} target="_blank" rel="noopener noreferrer" size="lg">
					<span class="icon-[lucide--message-circle] size-4" aria-hidden="true"></span>
					{t.apartments.ask}
				</Button>
			</div>
		{/snippet}
	</NativeDialog>
</li>
