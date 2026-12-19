<script lang="ts">
	// LIBRARIES
	import { useMutation } from 'convex-svelte';
	import { m } from '@/lib/paraglide/messages';
	import { getLocale } from '@/lib/paraglide/runtime.js';

	// CONVEX
	import { api } from '@convex/_generated/api';

	// COMPONENTS
	import { Button } from '@/components/ui/button/index.js';
	import { Input } from '@/components/ui/input/index.js';
	import { Spinner } from '@/components/ui/spinner/index.js';
	import * as Field from '@/components/ui/field/index.js';
	import NativeDialog from '@/components/ui/native-components/native-dialog/native-dialog.svelte';

	// CONFIG
	import { ACCOMMODATION_CONFIG } from '@/shared/features/accommodations/config.js';

	// UTILS
	import { formatCurrency } from '@/shared/utils/currency.js';
	import { toastMessage } from '@/utils/toastMessage.js';

	const uid = $props.id();

	const setNewYearPrices = useMutation(
		api.tables.accommodationDatePrices.mutations.setNewYearPrices.setNewYearPrices
	);

	// A cleared number input binds null.
	let price = $state<number | null | undefined>();
	let pending = $state(false);

	// Display only: the server picks 31 December in each property's own time zone.
	const year = new Date().getFullYear();
	const maxPrice = ACCOMMODATION_CONFIG.MAX_NIGHTLY_PRICE_MINOR / 100;
	const priceMinor = $derived(price == null ? undefined : Math.round(price * 100));
	const validPrice = $derived(
		priceMinor !== undefined &&
			priceMinor >= 1 &&
			priceMinor <= ACCOMMODATION_CONFIG.MAX_NIGHTLY_PRICE_MINOR
	);

	/** `null` resets 31 December to each listing's regular or weekend price. */
	async function apply(pricePerNightMinor: number | null, close: () => void): Promise<void> {
		if (pending) return;
		pending = true;
		try {
			const result = await setNewYearPrices({ pricePerNightMinor });
			if (pricePerNightMinor !== null) price = undefined;
			close();
			toastMessage({
				type: 'success',
				message: !result.isDone
					? m['MyAccommodationsPage.MyAccommodationsNewYearPrice.successLarge']()
					: pricePerNightMinor === null
						? m['MyAccommodationsPage.MyAccommodationsNewYearPrice.resetSuccess']({
								count: result.updated
							})
						: m['MyAccommodationsPage.MyAccommodationsNewYearPrice.setSuccess']({
								count: result.updated
							})
			});
		} catch (error) {
			toastMessage({ type: 'error', error, message: m['ErrorMessages.unexpected']() });
		} finally {
			pending = false;
		}
	}
</script>

{#snippet confirmDialog(mode: 'set' | 'reset')}
	{@const titleId = `${uid}-${mode}-title`}
	{@const isSet = mode === 'set'}
	<NativeDialog aria-labelledby={titleId}>
		{#snippet trigger({ id })}
			<Button
				type="button"
				variant={isSet ? 'default' : 'outline'}
				disabled={pending || (isSet && !validPrice)}
				commandfor={id}
				command="show-modal"
			>
				<span
					class={isSet ? 'icon-[lucide--sparkles]' : 'icon-[lucide--rotate-ccw]'}
					data-icon="inline-start"
					aria-hidden="true"
				></span>
				{isSet
					? m['MyAccommodationsPage.MyAccommodationsNewYearPrice.apply']()
					: m['MyAccommodationsPage.MyAccommodationsNewYearPrice.reset']()}
			</Button>
		{/snippet}
		{#snippet children({ id, close })}
			<div class="flex min-w-0 flex-col gap-5 p-4 sm:p-6">
				<h2 id={titleId} class="text-lg font-semibold">
					{isSet
						? m['MyAccommodationsPage.MyAccommodationsNewYearPrice.confirmSetTitle']({
								price: formatCurrency(priceMinor ?? 0, getLocale()),
								year
							})
						: m['MyAccommodationsPage.MyAccommodationsNewYearPrice.confirmResetTitle']({ year })}
				</h2>
				<p class="text-sm text-muted-foreground">
					{isSet
						? m['MyAccommodationsPage.MyAccommodationsNewYearPrice.confirmSetDescription']()
						: m['MyAccommodationsPage.MyAccommodationsNewYearPrice.confirmResetDescription']()}
				</p>
				<div class="flex flex-wrap justify-end gap-2">
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={pending}
						commandfor={id}
						command="close"
					>
						{m['MyAccommodationsPage.MyAccommodationsNewYearPrice.cancel']()}
					</Button>
					<Button
						type="button"
						size="sm"
						disabled={pending || (isSet && !validPrice)}
						onclick={() => void apply(isSet ? (priceMinor ?? null) : null, close)}
					>
						{#if pending}
							<Spinner data-icon="inline-start" />
						{/if}
						{m['MyAccommodationsPage.MyAccommodationsNewYearPrice.confirm']()}
					</Button>
				</div>
			</div>
		{/snippet}
	</NativeDialog>
{/snippet}

<section
	aria-labelledby={`${uid}-title`}
	class="flex flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground sm:p-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10"
>
	<div class="flex max-w-xl gap-4">
		<span
			class="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"
			aria-hidden="true"
		>
			<span class="icon-[lucide--party-popper] size-5"></span>
		</span>
		<div class="flex flex-col gap-1">
			<h2 id={`${uid}-title`} class="font-semibold tracking-tight">
				{m['MyAccommodationsPage.MyAccommodationsNewYearPrice.title']({ year })}
			</h2>
			<p class="text-sm leading-6 text-pretty text-muted-foreground">
				{m['MyAccommodationsPage.MyAccommodationsNewYearPrice.description']()}
			</p>
		</div>
	</div>

	<form
		class="flex flex-col gap-3 sm:flex-row sm:items-end"
		onsubmit={(event) => event.preventDefault()}
	>
		<Field.Field class="sm:w-44">
			<Field.Label for={`${uid}-price`}>
				{m['MyAccommodationsPage.MyAccommodationsNewYearPrice.priceLabel']()}
			</Field.Label>
			<Input
				id={`${uid}-price`}
				type="number"
				inputmode="decimal"
				min="0.01"
				max={maxPrice}
				step="0.01"
				disabled={pending}
				bind:value={price}
			/>
		</Field.Field>
		{@render confirmDialog('set')}
		{@render confirmDialog('reset')}
	</form>
</section>
