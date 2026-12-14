<script lang="ts">
	// LIBRARIES
	import { useMutation } from 'convex-svelte';
	import { m } from '@/lib/paraglide/messages';

	// CONVEX
	import { api } from '@convex/_generated/api';

	// COMPONENTS
	import { Button } from '@/components/ui/button/index.js';
	import { Input } from '@/components/ui/input/index.js';
	import { Spinner } from '@/components/ui/spinner/index.js';
	import * as Field from '@/components/ui/field/index.js';

	// CONFIG
	import { ACCOMMODATION_CONFIG } from '@/shared/features/accommodations/config.js';

	// UTILS
	import { toastMessage } from '@/utils/toastMessage.js';

	// TYPES
	import type { Id } from '@convex/_generated/dataModel';

	let {
		accommodationId,
		startDate,
		lastDate,
		disabled = false,
		pending = $bindable(false),
		onSaved
	}: {
		accommodationId: Id<'accommodations'>;
		startDate: string | undefined;
		lastDate: string | undefined;
		disabled?: boolean;
		pending?: boolean;
		onSaved: () => void;
	} = $props();

	const setDatePrices = useMutation(
		api.tables.accommodationDatePrices.mutations.setDatePrices.setDatePrices
	);
	const resetDatePrices = useMutation(
		api.tables.accommodationDatePrices.mutations.resetDatePrices.resetDatePrices
	);

	// A cleared number input binds null.
	let price = $state<number | null | undefined>();

	const maxPrice = ACCOMMODATION_CONFIG.MAX_NIGHTLY_PRICE_MINOR / 100;
	const priceMinor = $derived(price == null ? undefined : Math.round(price * 100));
	const validPrice = $derived(
		priceMinor !== undefined &&
			Number.isInteger(priceMinor) &&
			priceMinor >= 1 &&
			priceMinor <= ACCOMMODATION_CONFIG.MAX_NIGHTLY_PRICE_MINOR
	);
	const unavailable = $derived(disabled || pending || !startDate || !lastDate);

	/** `null` resets the selected nights to the listing's regular and weekend rates. */
	async function save(pricePerNightMinor: number | null): Promise<void> {
		if (unavailable || !startDate || !lastDate) return;
		pending = true;
		try {
			const range = { accommodationId, startDate, lastDate };
			if (pricePerNightMinor === null) await resetDatePrices(range);
			else await setDatePrices({ ...range, pricePerNightMinor });
			price = undefined;
			onSaved();
			toastMessage({
				type: 'success',
				message:
					pricePerNightMinor === null
						? m['MyAccommodationPage.MyAccommodationTabSelectedDates.priceResetSuccess']()
						: m['MyAccommodationPage.MyAccommodationTabSelectedDates.priceSetSuccess']()
			});
		} catch (error) {
			toastMessage({ type: 'error', error, message: m['ErrorMessages.unexpected']() });
		} finally {
			pending = false;
		}
	}
</script>

<form
	class="flex flex-col gap-3 border-t pt-5"
	onsubmit={(event) => {
		event.preventDefault();
		if (validPrice && priceMinor !== undefined) void save(priceMinor);
	}}
>
	<Field.Field>
		<Field.Label for="selected-dates-price">
			{m['MyAccommodationPage.MyAccommodationTabSelectedDates.nightlyRate']()}
		</Field.Label>
		<Input
			id="selected-dates-price"
			type="number"
			inputmode="decimal"
			min="0.01"
			max={maxPrice}
			step="0.01"
			required
			disabled={unavailable}
			bind:value={price}
		/>
		<Field.Description>
			{m['MyAccommodationPage.MyAccommodationTabSelectedDates.rateHint']()}
		</Field.Description>
	</Field.Field>

	<Button type="submit" variant="secondary" disabled={unavailable || !validPrice}>
		{#if pending}
			<Spinner />
		{:else}
			<span class="icon-[lucide--tag]" data-icon="inline-start" aria-hidden="true"></span>
		{/if}
		{m['MyAccommodationPage.MyAccommodationTabSelectedDates.setPrice']()}
	</Button>
	<Button type="button" variant="outline" disabled={unavailable} onclick={() => void save(null)}>
		<span class="icon-[lucide--rotate-ccw]" data-icon="inline-start" aria-hidden="true"></span>
		{m['MyAccommodationPage.MyAccommodationTabSelectedDates.resetPrice']()}
	</Button>
</form>
