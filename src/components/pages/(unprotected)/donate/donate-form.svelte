<script lang="ts">
	// COMPONENTS
	import * as Card from '@/components/ui/card/index.js';
	import { Button } from '@/components/ui/button/index.js';
	import { Input } from '@/components/ui/input/index.js';
	import { Spinner } from '@/components/ui/spinner/index.js';

	// CONFIG
	import { DONATION_CONFIG, isValidDonationAmount } from '@/features/donations/config.js';

	// UTILS
	import { m } from '@/lib/paraglide/messages';
	import { toastMessage } from '@/utils/toastMessage.js';

	let amount = $state('');
	let isLoading = $state(false);

	const parsedAmount = $derived(Number(amount));
	const isValidAmount = $derived(amount !== '' && isValidDonationAmount(parsedAmount));
	const showAmountError = $derived(amount !== '' && !isValidAmount);

	async function handlePay(): Promise<void> {
		if (isLoading || !isValidAmount) return;
		isLoading = true;

		try {
			const response = await fetch('/api/payment/donate/initiate', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ amount: parsedAmount })
			});
			if (!response.ok) throw new Error('Failed to initiate payment');

			const { gatewayUrl, ...fields }: Record<string, string> = await response.json();

			// The gateway expects a top-level form POST with the signed fields.
			const form = document.createElement('form');
			form.method = 'POST';
			form.action = gatewayUrl;
			form.style.display = 'none';

			for (const [key, value] of Object.entries(fields)) {
				const input = document.createElement('input');
				input.type = 'hidden';
				input.name = key;
				input.value = String(value);
				form.appendChild(input);
			}

			document.body.appendChild(form);
			form.submit();
		} catch (error) {
			isLoading = false;
			toastMessage({
				type: 'error',
				error,
				message: m['DonatePage.DonateForm.initiateFailed']()
			});
		}
	}
</script>

<Card.Root class="border-2 shadow-lg">
	<Card.Content
		class="flex flex-col items-center justify-center px-6 py-10 text-center md:px-8 md:py-14"
	>
		<div class="mb-8 rounded-full bg-primary/10 p-5">
			<span class="icon-[lucide--credit-card] size-14 text-primary" aria-hidden="true"></span>
		</div>

		<h1 class="mb-3 text-3xl font-bold text-foreground md:text-4xl">
			{m['DonatePage.DonateForm.title']()}
		</h1>

		<p class="mb-10 text-base text-muted-foreground">
			{m['DonatePage.DonateForm.lead']()}
		</p>

		<div class="mb-8 w-full max-w-xs">
			<div class="relative">
				<Input
					type="number"
					placeholder={m['DonatePage.DonateForm.placeholder']()}
					aria-label={m['DonatePage.DonateForm.amountLabel']()}
					aria-invalid={showAmountError}
					aria-describedby={showAmountError ? 'donate-amount-error' : undefined}
					min={DONATION_CONFIG.MIN_AMOUNT_RSD}
					max={DONATION_CONFIG.MAX_AMOUNT_RSD}
					step="1"
					bind:value={amount}
					class="h-14 pr-16 text-center text-2xl font-semibold"
					onkeydown={(event: KeyboardEvent) => {
						if (event.key === 'Enter' && isValidAmount) handlePay();
					}}
				/>
				<span
					class="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm font-medium text-muted-foreground"
				>
					RSD
				</span>
			</div>
			{#if showAmountError}
				<p id="donate-amount-error" class="mt-2 text-sm text-destructive">
					{m['DonatePage.DonateForm.invalidAmount']({
						min: DONATION_CONFIG.MIN_AMOUNT_RSD.toLocaleString('sr-RS'),
						max: DONATION_CONFIG.MAX_AMOUNT_RSD.toLocaleString('sr-RS')
					})}
				</p>
			{/if}
		</div>

		<Button
			size="lg"
			class="w-full max-w-xs"
			disabled={!isValidAmount || isLoading}
			onclick={handlePay}
		>
			{#if isLoading}
				<Spinner class="mr-2 size-5" />
				{m['DonatePage.DonateForm.redirecting']()}
			{:else}
				{m['DonatePage.DonateForm.pay']({
					amount: isValidAmount ? `${parsedAmount.toLocaleString('sr-RS')} RSD` : ''
				})}
			{/if}
		</Button>
	</Card.Content>
</Card.Root>
