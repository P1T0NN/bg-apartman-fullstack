<script lang="ts">
	// COMPONENTS
	import * as Card from '@/components/ui/card/index.js';
	import ButtonLink from '@/components/ui/custom-components/button-link/button-link.svelte';

	// CONFIG
	import { UNPROTECTED_PAGE_ENDPOINTS } from '@/shared/constants/pageEndpoints.js';

	// UTILS
	import { m } from '@/lib/paraglide/messages';

	let { status, orderId }: { status: 'success' | 'failure'; orderId: string | null } = $props();

	const success = $derived(status === 'success');
</script>

<Card.Root class="border-2 shadow-lg">
	<Card.Content
		class="flex flex-col items-center justify-center px-6 py-12 text-center md:px-8 md:py-16"
	>
		<div
			class={[
				'mb-8 animate-in rounded-full p-5 duration-500 fade-in zoom-in',
				success ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'
			]}
		>
			<span
				class={[
					'size-16',
					success
						? 'icon-[lucide--circle-check] text-green-600 dark:text-green-500'
						: 'icon-[lucide--circle-x] text-red-600 dark:text-red-500'
				]}
				aria-hidden="true"
			></span>
		</div>

		<h1 class="mb-4 text-3xl font-bold text-foreground md:text-4xl">
			{success
				? m['DonatePage.DonateResult.successTitle']()
				: m['DonatePage.DonateResult.failureTitle']()}
		</h1>

		<p class="mb-8 text-lg text-muted-foreground">
			{success
				? m['DonatePage.DonateResult.successText']()
				: m['DonatePage.DonateResult.failureText']()}
		</p>

		{#if success && orderId}
			<div class="mb-8 w-full max-w-md rounded-lg border bg-muted p-4">
				<p class="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
					{m['DonatePage.DonateResult.orderReference']()}
				</p>
				<p class="font-mono text-base font-semibold break-all text-foreground">
					{orderId}
				</p>
			</div>
		{/if}

		<ButtonLink
			href={UNPROTECTED_PAGE_ENDPOINTS.DONATE}
			size="lg"
			class="w-full min-w-50 md:w-auto"
		>
			{success
				? m['DonatePage.DonateResult.anotherPayment']()
				: m['DonatePage.DonateResult.tryAgain']()}
		</ButtonLink>
	</Card.Content>
</Card.Root>
