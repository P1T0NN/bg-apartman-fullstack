<script lang="ts">
	import { m } from '@/lib/paraglide/messages';
	import type { Doc } from '@convex/_generated/dataModel';

	let {
		terms
	}: {
		terms: Pick<
			NonNullable<Doc<'accommodations'>['monthlyRental']>,
			'whiteCardProvided' | 'contractRequirement'
		>;
	} = $props();
</script>

<dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
	<dt class="text-muted-foreground">{m['AddAccommodationPage.MidTermRental.whiteCardReview']()}</dt>
	<dd>
		{terms.whiteCardProvided
			? m['AddAccommodationPage.MidTermRental.provided']()
			: m['AddAccommodationPage.MidTermRental.notProvided']()}
	</dd>
	<dt class="text-muted-foreground">{m['AddAccommodationPage.MidTermRental.contract']()}</dt>
	<dd>
		{m[`AddAccommodationPage.MidTermRental.contractOptions.${terms.contractRequirement}`]()}
		{#if terms.contractRequirement === 'optional'}
			<span class="text-muted-foreground">
				({m['AddAccommodationPage.MidTermRental.optionalHint']()})
			</span>
		{/if}
	</dd>
</dl>
