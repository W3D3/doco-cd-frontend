<script lang="ts">
	import Badge from './ui/Badge.svelte';

	type Props = { status?: string | null; class?: string };
	let { status, class: className }: Props = $props();

	const variant = $derived.by(() => {
		const s = (status ?? '').toLowerCase();
		if (!s) return 'muted' as const;
		if (s.includes('running') || s.includes('healthy') || s === 'up') return 'success' as const;
		if (s.includes('restart')) return 'warning' as const;
		if (
			s.includes('exit') ||
			s.includes('dead') ||
			s.includes('error') ||
			s.includes('unhealthy')
		)
			return 'destructive' as const;
		if (s.includes('paused') || s.includes('created')) return 'secondary' as const;
		return 'muted' as const;
	});

	const dotColor = $derived.by(() => {
		switch (variant) {
			case 'success':
				return 'bg-success';
			case 'warning':
				return 'bg-warning';
			case 'destructive':
				return 'bg-destructive';
			case 'secondary':
				return 'bg-muted-foreground';
			default:
				return 'bg-muted-foreground';
		}
	});
</script>

<Badge {variant} class={className}>
	<span class="relative flex h-2 w-2">
		{#if variant === 'success'}
			<span
				class="absolute inline-flex h-full w-full animate-ping rounded-full {dotColor} opacity-60"
			></span>
		{/if}
		<span class="relative inline-flex h-2 w-2 rounded-full {dotColor}"></span>
	</span>
	<span class="capitalize">{status || 'unknown'}</span>
</Badge>
