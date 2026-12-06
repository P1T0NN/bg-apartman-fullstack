<script lang="ts">
	// COMPONENTS
	import { Button } from '@/components/ui/button/index.js';
	import Section from '@/components/ui/custom-components/section/section.svelte';
	import StaticImage from '@/components/ui/custom-components/static-image/static-image.svelte';

	// CONFIG
	import { COMPANY_DATA } from '@/shared/config.js';

	// DATA
	import { imageSrc, imageSrcset, type LongStayCopy } from './longStayData.js';

	let { t }: { t: LongStayCopy } = $props();

	const uid = $props.id();
	const image = '/midterm-longterm/opt/twobedroom/twobedroom1';
</script>

<Section aria-labelledby={`${uid}-title`}>
	<div
		class="relative isolate flex flex-col items-center gap-5 overflow-hidden rounded-4xl bg-header px-6 py-16 text-center text-white sm:py-24"
	>
		<StaticImage
			src={imageSrc(image)}
			srcset={imageSrcset(image)}
			sizes="(min-width: 1152px) 1104px, 100vw"
			alt=""
			loading="lazy"
			class="absolute inset-0 -z-20 size-full object-cover"
		/>

		<!-- Darkens the photo for legible type -->
		<div class="absolute inset-0 -z-10 bg-black/65" aria-hidden="true"></div>

		<h2
			id={`${uid}-title`}
			class="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
		>
			{t.cta.title}
		</h2>

		<p class="max-w-xl text-base text-pretty text-white/80 sm:text-lg">{t.cta.description}</p>

		<Button
			href={COMPANY_DATA.WHATSAPP_CONTACT_URL}
			target="_blank"
			rel="noopener noreferrer"
			size="lg"
			class="mt-3"
		>
			<span class="icon-[lucide--message-circle] size-4" aria-hidden="true"></span>
			{t.cta.button}
		</Button>
	</div>
</Section>
