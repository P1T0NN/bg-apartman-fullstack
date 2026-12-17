<script lang="ts">
	let { value, label }: { value: string; label: string } = $props();
</script>

<li class="flex items-center gap-4 sm:flex-col sm:items-start sm:gap-1">
	<span
		class="w-32 shrink-0 text-2xl font-semibold tracking-tight text-primary tabular-nums sm:w-auto"
	>
		{value}
	</span>

	<span class="text-sm text-pretty text-white/80">{label}</span>
</li>
