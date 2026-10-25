<script lang="ts">
	// LIBRARIES
	import { m } from '@/lib/paraglide/messages';
	import { getLocale } from '@/lib/paraglide/runtime';

	// COMPONENTS
	import LanguageOptions from './language-options.svelte';
	import NativePopover from '@/components/ui/native-components/native-popover/native-popover.svelte';

	const uid = $props.id();
	const menuItemClass =
		'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none';
</script>

<!-- Desktop only; on compact screens the same options sit inside the header menu. -->
<NativePopover
	id={`${uid}-language`}
	triggerLabel={m['I18nFeature.LanguageSwitcher.label']()}
	triggerClass="hidden h-10 gap-1.5 px-3 text-sm font-medium hover:bg-header-foreground/10 lg:inline-flex"
	align="end"
	class="w-44"
>
	{#snippet trigger()}
		<span class="icon-[lucide--globe] size-4" aria-hidden="true"></span>
		<span>{getLocale().toUpperCase()}</span>
	{/snippet}
	<LanguageOptions class={menuItemClass} />
</NativePopover>
