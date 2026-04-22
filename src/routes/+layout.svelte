<script lang="ts">
	import './layout.css';
	import { ModeWatcher, toggleMode, mode } from 'mode-watcher';
	import { Container, ExternalLink, Moon, Sun } from '@lucide/svelte';
	import Button from '$lib/components/ui/Button.svelte';

	let { children } = $props();
</script>

<svelte:head><title>doco-cd</title></svelte:head>

<ModeWatcher />

<div class="flex min-h-screen flex-col">
	<header class="border-b bg-card/50 backdrop-blur sticky top-0 z-40">
		<div class="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
			<a href="/" class="flex items-center gap-2 font-semibold">
				<Container class="size-5 text-primary" />
				<span>doco-cd</span>
				<span class="text-xs font-normal text-muted-foreground">dashboard</span>
			</a>
			<div class="flex items-center gap-1">
				<Button
					variant="ghost"
					size="icon"
					onclick={toggleMode}
					aria-label="Toggle theme"
				>
					{#if mode.current === 'dark'}
						<Sun />
					{:else}
						<Moon />
					{/if}
				</Button>
				<a
					href="https://github.com/kimdre/doco-cd"
					target="_blank"
					rel="noreferrer"
					class="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground"
					aria-label="GitHub repository"
				>
					<ExternalLink class="size-4" />
				</a>
			</div>
		</div>
	</header>

	<main class="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
		{@render children()}
	</main>

	<footer class="border-t py-4 text-center text-xs text-muted-foreground">
		<a
			href="https://doco.cd"
			target="_blank"
			rel="noreferrer"
			class="hover:text-foreground hover:underline"
		>
			doco-cd
		</a>
		— Docker Compose Continuous Deployment
	</footer>
</div>
