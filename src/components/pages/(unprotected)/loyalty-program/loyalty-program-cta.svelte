<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// COMPONENTS
	import LoyaltyProgramActions from './loyalty-program-actions.svelte';
	import Section from '@/components/ui/custom-components/section/section.svelte';
	import StaticImage from '@/components/ui/custom-components/static-image/static-image.svelte';

	// DATA
	import {
		LOYALTY_LEVELS,
		LOYALTY_MEMBER_DISCOUNT
	} from '@/shared/features/loyalty/data/loyaltyData.js';

	const uid = $props.id();
</script>

<Section aria-labelledby={`${uid}-title`}>
	<div
		class="relative isolate flex flex-col items-center gap-5 overflow-hidden rounded-4xl bg-header px-6 py-16 text-center text-white sm:py-24"
	>
		<StaticImage
			src="/root/opt/hero-image-1280w.webp"
			srcset="/root/opt/hero-image-640w.webp 640w, /root/opt/hero-image-960w.webp 960w, /root/opt/hero-image-1280w.webp 1280w"
			sizes="(min-width: 1152px) 1104px, 100vw"
			alt=""
			loading="lazy"
			class="absolute inset-0 -z-20 size-full object-cover object-bottom"
		/>

		<!-- Darkens the photo for legible type -->
		<div class="absolute inset-0 -z-10 bg-black/65" aria-hidden="true"></div>

		<h2
			id={`${uid}-title`}
			class="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
		>
			{m['LoyaltyProgramPage.LoyaltyProgramCta.title']({ discount: LOYALTY_MEMBER_DISCOUNT })}
		</h2>

		<p class="max-w-xl text-base text-pretty text-white/80 sm:text-lg">
			{m['LoyaltyProgramPage.LoyaltyProgramCta.description']({
				stays: LOYALTY_LEVELS[0].stays
			})}
		</p>

		<div class="mt-3 flex justify-center">
			<LoyaltyProgramActions />
		</div>
	</div>
</Section>
