<script lang="ts">
	// SVELTEKIT IMPORTS
	import { page } from '$app/state';

	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';

	// COMPONENTS
	import ButtonLink from '@/components/ui/custom-components/button-link/button-link.svelte';

	// CONFIG
	import {
		PROTECTED_PAGE_ENDPOINTS,
		UNPROTECTED_PAGE_ENDPOINTS
	} from '@/shared/constants/pageEndpoints.js';

	// DATA
	import { AUTH_REDIRECT_PARAM } from '@/shared/features/auth/data/authData.js';

	// New and returning members both land on their progress after authenticating.
	const redirectQuery = `?${AUTH_REDIRECT_PARAM}=${encodeURIComponent(PROTECTED_PAGE_ENDPOINTS.MY_BENEFITS)}`;
	const outlineClass =
		'border-header-foreground/25 bg-transparent text-header-foreground hover:bg-header-foreground/10 hover:text-header-foreground';
</script>

<div class="flex flex-wrap gap-3">
	{#if page.data.authState?.isAuthenticated}
		<ButtonLink href={PROTECTED_PAGE_ENDPOINTS.MY_BENEFITS} size="lg">
			{m['BenefitsPage.pageTitle']()}
		</ButtonLink>

		<ButtonLink
			href={UNPROTECTED_PAGE_ENDPOINTS.SEARCH}
			variant="outline"
			size="lg"
			class={outlineClass}
		>
			{m['BenefitsPage.BenefitsSummary.findStay']()}
		</ButtonLink>
	{:else}
		<ButtonLink href={`${UNPROTECTED_PAGE_ENDPOINTS.SIGN_UP}${redirectQuery}`} size="lg">
			{m['LoyaltyProgramPage.LoyaltyProgramActions.createAccount']()}
		</ButtonLink>

		<ButtonLink
			href={`${UNPROTECTED_PAGE_ENDPOINTS.LOGIN}${redirectQuery}`}
			variant="outline"
			size="lg"
			class={outlineClass}
		>
			{m['LoyaltyProgramPage.LoyaltyProgramActions.logIn']()}
		</ButtonLink>
	{/if}
</div>
