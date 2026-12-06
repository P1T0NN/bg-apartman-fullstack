<script lang="ts">
	let { title, description }: { title: string; description: string } = $props();
</script>

<header class="mb-8 grid gap-3 sm:mb-10">
	<h1 class="text-3xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
	<p class="max-w-2xl text-base text-muted-foreground">{description}</p>
</header>
