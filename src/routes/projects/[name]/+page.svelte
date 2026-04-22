<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import {
		AlertCircle,
		ArrowLeft,
		Play,
		RefreshCw,
		RotateCw,
		Square,
		Trash2
	} from '@lucide/svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import StatusBadge from '$lib/components/StatusBadge.svelte';
	import { formatDate } from '$lib/utils';
	import type { ContainerSummary, ProjectAction } from '$lib/types';

	const name = $derived(page.params.name!);

	let containers = $state<ContainerSummary[]>([]);
	let loading = $state(true);
	let error = $state<string | null>(null);
	let pending = $state<string | null>(null);
	let actionMessage = $state<{ kind: 'ok' | 'err'; text: string } | null>(null);

	async function load() {
		loading = true;
		error = null;
		try {
			const res = await fetch(`/api/projects/${encodeURIComponent(name)}`);
			if (!res.ok) {
				const body = await res.json().catch(() => ({}));
				throw new Error(body.error ?? `HTTP ${res.status}`);
			}
			containers = (await res.json()) as ContainerSummary[];
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			loading = false;
		}
	}

	async function runAction(action: ProjectAction) {
		pending = action;
		actionMessage = null;
		try {
			const res = await fetch(`/api/projects/${encodeURIComponent(name)}/${action}`, {
				method: 'POST'
			});
			const body = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`);
			actionMessage = { kind: 'ok', text: `Project ${action} triggered.` };
			await load();
		} catch (e) {
			actionMessage = {
				kind: 'err',
				text: e instanceof Error ? e.message : String(e)
			};
		} finally {
			pending = null;
		}
	}

	async function destroy() {
		if (!confirm(`Delete project "${name}"? This will down the stack.`)) return;
		pending = 'delete';
		actionMessage = null;
		try {
			const res = await fetch(`/api/projects/${encodeURIComponent(name)}`, {
				method: 'DELETE'
			});
			const body = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`);
			await goto('/');
		} catch (e) {
			actionMessage = {
				kind: 'err',
				text: e instanceof Error ? e.message : String(e)
			};
			pending = null;
		}
	}

	onMount(load);
</script>

<div class="space-y-6">
	<div>
		<a
			href="/"
			class="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
		>
			<ArrowLeft class="size-4" />
			Back to dashboard
		</a>
	</div>

	<div class="flex flex-wrap items-end justify-between gap-4">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">{name}</h1>
			<p class="text-sm text-muted-foreground">
				{containers.length}
				{containers.length === 1 ? 'container' : 'containers'}
			</p>
		</div>
		<div class="flex flex-wrap gap-2">
			<Button variant="outline" size="sm" onclick={load} disabled={loading || pending !== null}>
				<RefreshCw class={loading ? 'animate-spin' : ''} />
				Refresh
			</Button>
			<Button
				variant="outline"
				size="sm"
				onclick={() => runAction('start')}
				disabled={pending !== null}
			>
				<Play />
				Start
			</Button>
			<Button
				variant="outline"
				size="sm"
				onclick={() => runAction('restart')}
				disabled={pending !== null}
			>
				<RotateCw class={pending === 'restart' ? 'animate-spin' : ''} />
				Restart
			</Button>
			<Button
				variant="outline"
				size="sm"
				onclick={() => runAction('stop')}
				disabled={pending !== null}
			>
				<Square />
				Stop
			</Button>
			<Button
				variant="destructive"
				size="sm"
				onclick={destroy}
				disabled={pending !== null}
			>
				<Trash2 />
				Delete
			</Button>
		</div>
	</div>

	{#if actionMessage}
		<div
			class="rounded-md border p-3 text-sm {actionMessage.kind === 'ok'
				? 'border-success/50 bg-success/10 text-foreground'
				: 'border-destructive/50 bg-destructive/10 text-foreground'}"
		>
			{actionMessage.text}
		</div>
	{/if}

	<Card>
		<div class="border-b p-4">
			<h2 class="text-lg font-semibold">Containers</h2>
		</div>

		{#if loading}
			<div class="space-y-2 p-6">
				{#each Array(3) as _}
					<div class="h-12 animate-pulse rounded-md bg-muted"></div>
				{/each}
			</div>
		{:else if error}
			<div class="p-6">
				<div class="flex items-start gap-3 rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm">
					<AlertCircle class="size-5 shrink-0 text-destructive" />
					<div>
						<p class="font-medium">Failed to load containers</p>
						<p class="mt-1 text-muted-foreground">{error}</p>
					</div>
				</div>
			</div>
		{:else if containers.length === 0}
			<div class="p-12 text-center text-sm text-muted-foreground">
				No containers found for this project.
			</div>
		{:else}
			<div class="overflow-x-auto">
				<table class="w-full text-sm">
					<thead class="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
						<tr>
							<th class="px-4 py-3 text-left font-medium">Service</th>
							<th class="px-4 py-3 text-left font-medium">Image</th>
							<th class="px-4 py-3 text-left font-medium">State</th>
							<th class="px-4 py-3 text-left font-medium">Health</th>
							<th class="px-4 py-3 text-left font-medium">Ports</th>
							<th class="px-4 py-3 text-left font-medium">Created</th>
						</tr>
					</thead>
					<tbody class="divide-y">
						{#each containers as c (c.ID)}
							<tr class="hover:bg-muted/30">
								<td class="px-4 py-3">
									<div class="font-medium">{c.Service}</div>
									<div class="text-xs text-muted-foreground">{c.Name}</div>
								</td>
								<td class="px-4 py-3 font-mono text-xs">{c.Image}</td>
								<td class="px-4 py-3">
									<StatusBadge status={c.State} />
									{#if c.Status}
										<p class="mt-1 text-xs text-muted-foreground">{c.Status}</p>
									{/if}
								</td>
								<td class="px-4 py-3">
									{#if c.Health}
										<StatusBadge status={c.Health} />
									{:else}
										<span class="text-muted-foreground">—</span>
									{/if}
								</td>
								<td class="px-4 py-3">
									{#if c.Publishers && c.Publishers.length > 0}
										<div class="flex flex-wrap gap-1">
											{#each c.Publishers.filter((p) => p.PublishedPort > 0) as pub}
												<Badge variant="muted">
													{pub.PublishedPort}:{pub.TargetPort}/{pub.Protocol}
												</Badge>
											{/each}
										</div>
									{:else}
										<span class="text-muted-foreground">—</span>
									{/if}
								</td>
								<td class="px-4 py-3 text-muted-foreground">
									{c.Created ? formatDate(c.Created * 1000) : '—'}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</Card>
</div>
