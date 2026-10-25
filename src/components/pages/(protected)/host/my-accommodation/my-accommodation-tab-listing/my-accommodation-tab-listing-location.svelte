<script lang="ts">
	import { untrack } from 'svelte';
	import GoogleMap from '@/components/ui/custom-components/google-components/google-map/google-map.svelte';
	import AccommodationTimeZone from '@/features/accommodations/components/accommodation-time-zone/accommodation-time-zone.svelte';
	import { useAccommodationTimeZone } from '@/features/accommodations/hooks/useAccommodationTimeZone.svelte.js';
	import { geocodeAccommodationAddress } from '@/features/accommodations/utils/geocodeAccommodationAddress.js';
	import { getCountryName } from '@/shared/utils/countries.js';
	import * as Field from '@/components/ui/field/index.js';
	import { m } from '@/lib/paraglide/messages';
	import type {
		FormFieldContext,
		FormValue
	} from '@/components/ui/custom-components/form/formTypes.js';
	import type { Attachment } from 'svelte/attachments';

	let { context }: { context: FormFieldContext<FormValue> } = $props();
	const uid = $props.id();
	const timeZone = useAccommodationTimeZone(() => context);
	const position = $derived(
		context.inputValue('latitude') !== '' && context.inputValue('longitude') !== ''
			? {
					lat: Number(context.inputValue('latitude')),
					lng: Number(context.inputValue('longitude'))
				}
			: null
	);
	const address = $derived({
		street: context.inputValue('address.street').trim(),
		streetNumber: context.inputValue('address.streetNumber').trim(),
		city: context.inputValue('address.city').trim(),
		postalCode: context.inputValue('address.postalCode').trim(),
		country: context.inputValue('address.country').trim()
	});
	const addressKey = $derived(JSON.stringify(address));
	const addressComplete = $derived(
		address.street.length >= 3 && address.city.length >= 2 && address.country.length >= 2
	);
	// The saved pin belongs to the saved address; any address edit re-locates it.
	// svelte-ignore state_referenced_locally
	let pinAddress = $state(addressKey);
	let mapStatus = $state<'idle' | 'searching' | 'noResult'>('idle');

	function setPosition(point: { lat: number; lng: number }) {
		void timeZone.setPosition(point);
		pinAddress = addressKey;
		mapStatus = 'idle';
	}

	function locateAddress(key: string): Attachment<HTMLElement> {
		return () =>
			// Re-run only when the address key changes; clearing the pin and time zone writes
			// form values this body reads, so tracking them would loop forever.
			untrack(() => {
				if (pinAddress === key) return;

				context.setValue('latitude', undefined);
				context.setValue('longitude', undefined);
				pinAddress = '';
				timeZone.clear();
				mapStatus = 'idle';
				if (!addressComplete) return;

				mapStatus = 'searching';
				const controller = new AbortController();
				let cancelled = false;
				const timeout = setTimeout(async () => {
					try {
						const result = await geocodeAccommodationAddress(address, controller.signal);
						if (cancelled || pinAddress === key) return;
						if (!result.position) {
							mapStatus = 'noResult';
							return;
						}
						// Store Google's English city and country ("Belgrade", "Serbia") so guest search finds it.
						// Set it before the pin so the pin is keyed to the corrected address.
						if (result.city) context.setValue('address.city', result.city);
						if (result.countryCode)
							context.setValue('address.country', getCountryName(result.countryCode));
						setPosition(result.position);
					} catch {
						if (!cancelled) mapStatus = 'noResult';
					}
				}, 600);

				return () => {
					cancelled = true;
					clearTimeout(timeout);
					controller.abort();
				};
			});
	}
</script>

<section
	class="flex flex-col gap-3"
	aria-labelledby={`${uid}-title`}
	{@attach locateAddress(addressKey)}
>
	<div>
		<h3 id={`${uid}-title`} class="font-medium">
			{m['MyAccommodationPage.MyAccommodationTabListingEditor.mapTitle']()}
		</h3>
		<p class="text-sm text-muted-foreground">
			{m['MyAccommodationPage.MyAccommodationTabListingEditor.mapHint']()}
		</p>
	</div>
	<GoogleMap
		{position}
		onPositionChange={setPosition}
		disabled={context.disabled}
		label={m['MyAccommodationPage.MyAccommodationTabListingEditor.mapTitle']()}
		pinTitle={m['AddAccommodationPage.AddAccommodationFormLocation.mapPinTitle']()}
		loadingText={m['AddAccommodationPage.AddAccommodationFormLocation.mapLoading']()}
		errorText={m['AddAccommodationPage.AddAccommodationFormLocation.mapUnavailable']()}
	/>

	{#if mapStatus === 'searching'}
		<p class="text-sm text-muted-foreground" role="status">
			{m['AddAccommodationPage.AddAccommodationFormLocation.mapSearching']()}
		</p>
	{:else if mapStatus === 'noResult'}
		<p class="text-sm text-muted-foreground" role="status">
			{m['AddAccommodationPage.AddAccommodationFormLocation.mapNoResult']()}
		</p>
	{/if}

	{#if context.errors.latitude || context.errors.longitude}
		<Field.Error>
			{m['MyAccommodationPage.MyAccommodationTabListingEditor.mapPinRequired']()}
		</Field.Error>
	{/if}

	<AccommodationTimeZone
		{context}
		pending={timeZone.pending}
		error={timeZone.error}
		onretry={position ? timeZone.retry : undefined}
	/>
</section>
