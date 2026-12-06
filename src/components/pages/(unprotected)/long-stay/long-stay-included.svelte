<script lang="ts">
	// COMPONENTS
	import Section from '@/components/ui/custom-components/section/section.svelte';

	// UTILS
	import { cn } from '@/utils/utils.js';

	// DATA
	import type { LongStayCopy } from './longStayData.js';

	let { t }: { t: LongStayCopy } = $props();

	const uid = $props.id();
	const icons = ['icon-[lucide--receipt]', 'icon-[lucide--wifi]', 'icon-[lucide--square-parking]'];
</script>

<Section aria-labelledby={`${uid}-title`} class="bg-muted">
	<div class="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
		<div class="flex flex-col gap-3">
			<h2
				id={`${uid}-title`}
				class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
			>
				{t.included.title}
			</h2>

			<p class="text-lg text-pretty text-muted-foreground">{t.included.description}</p>
		</div>

		<div class="flex flex-col gap-4">
			<ul class="grid gap-4 sm:grid-cols-3">
				{#each t.included.items as item, index (item)}
					<li class="flex flex-col gap-3 rounded-3xl border border-border bg-background p-5">
						<span class={cn(icons[index], 'size-6 text-primary')} aria-hidden="true"></span>
						<span class="font-medium text-pretty">{item}</span>
					</li>
				{/each}
			</ul>

			<p
				class="flex items-start gap-3 rounded-3xl border border-primary/30 bg-primary/10 p-5 text-pretty"
			>
				<span
					class="mt-0.5 icon-[lucide--sparkles] size-5 shrink-0 text-primary"
					aria-hidden="true"
				></span>
				{t.included.premiumNote}
			</p>
		</div>
	</div>
</Section>
