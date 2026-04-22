<script lang="ts">
	import { cn } from '$lib/utils';
	import { tv, type VariantProps } from 'tailwind-variants';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	const badge = tv({
		base: 'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
		variants: {
			variant: {
				default: 'border-transparent bg-primary text-primary-foreground',
				secondary: 'border-transparent bg-secondary text-secondary-foreground',
				outline: 'text-foreground',
				success: 'border-transparent bg-success/15 text-success',
				warning: 'border-transparent bg-warning/15 text-warning',
				destructive: 'border-transparent bg-destructive/15 text-destructive',
				muted: 'border-transparent bg-muted text-muted-foreground'
			}
		},
		defaultVariants: { variant: 'default' }
	});

	type V = VariantProps<typeof badge>;
	type Props = HTMLAttributes<HTMLSpanElement> & { variant?: V['variant']; children?: Snippet };
	let { class: className, variant = 'default', children, ...rest }: Props = $props();
</script>

<span class={cn(badge({ variant }), className)} {...rest}>
	{@render children?.()}
</span>
