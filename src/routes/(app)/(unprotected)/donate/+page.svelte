<script lang="ts">
	// SVELTEKIT IMPORTS
	import { page } from '$app/state';

	// COMPONENTS
	import DonateForm from '@/components/pages/(unprotected)/donate/donate-form.svelte';
	import DonateResult from '@/components/pages/(unprotected)/donate/donate-result.svelte';
	import SvelteHead from '@/components/ui/custom-components/svelte-head/svelte-head.svelte';

	// UTILS
	import { m } from '@/lib/paraglide/messages';

	// The bank returns here with ?status=success|failure&OrderID=...
	const status = $derived(page.url.searchParams.get('status'));
	const orderId = $derived(page.url.searchParams.get('OrderID'));
</script>

<SvelteHead title={m['DonatePage.pageTitle']()} description={m['DonatePage.description']()} />

<div class="flex min-h-screen items-center justify-center bg-background px-4 py-12 md:py-16">
	<div class="w-full max-w-lg">
		{#if status === 'success' || status === 'failure'}
			<DonateResult {status} {orderId} />
		{:else}
			<DonateForm />
		{/if}
	</div>
</div>
