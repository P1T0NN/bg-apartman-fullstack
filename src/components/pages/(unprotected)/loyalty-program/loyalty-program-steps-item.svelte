<script lang="ts">
	let { position, title, description }: { position: number; title: string; description: string } =
		$props();
</script>

<li class="flex flex-col gap-2 border-t-2 border-foreground pt-4">
	<span class="text-sm font-semibold tabular-nums" aria-hidden="true">{position}</span>
	<h3 class="text-lg font-semibold tracking-tight text-balance">{title}</h3>
	<p class="text-sm leading-6 text-pretty text-muted-foreground">{description}</p>
</li>
