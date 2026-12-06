<script lang="ts">
	// COMPONENTS
	import LongStayApartmentItem from './long-stay-apartment-item.svelte';
	import Section from '@/components/ui/custom-components/section/section.svelte';

	// DATA
	import { LONG_STAY_UNITS, type LongStayCopy, type LongStayLanguage } from './longStayData.js';

	let { t, language }: { t: LongStayCopy; language: LongStayLanguage } = $props();

	const uid = $props.id();
</script>

<Section id="apartments" aria-labelledby={`${uid}-title`} class="scroll-mt-16">
	<div class="flex flex-col gap-8">
		<div class="flex max-w-2xl flex-col gap-3">
			<h2
				id={`${uid}-title`}
				class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
			>
				{t.apartments.title}
			</h2>

			<p class="text-pretty text-muted-foreground">{t.apartments.description}</p>
		</div>

		<ul class="grid gap-6 sm:grid-cols-2">
			{#each LONG_STAY_UNITS as unit (unit.key)}
				<LongStayApartmentItem {unit} {t} {language} />
			{/each}
		</ul>
	</div>
</Section>
