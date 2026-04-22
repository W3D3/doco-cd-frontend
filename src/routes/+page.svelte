<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { Activity, AlertCircle, CheckCircle2, FolderOpen, RefreshCw, Search } from '@lucide/svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import StatusBadge from '$lib/components/StatusBadge.svelte';
	import { relativeTime } from '$lib/utils';
	import type { ComposeProject, HealthStatus } from '$lib/types';

	let health = $state<HealthStatus | null>(null);
	let healthLoading = $state(true);

	let projects = $state<ComposeProject[]>([]);
	let projectsLoading = $state(true);
	let projectsError = $state<string | null>(null);
	let refreshing = $state(false);
	let query = $state('');

	let healthTimer: ReturnType<typeof setInterval> | undefined;

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return projects;
		return projects.filter(
			(p) =>
				p.Name.toLowerCase().includes(q) ||
				(p.Status ?? '').toLowerCase().includes(q) ||
				(p.Services ?? []).some((s) => s.toLowerCase().includes(q))
		);
	});

	async function loadHealth() {
		try {
			const res = await fetch('/api/health');
			health = (await res.json()) as HealthStatus;
		} catch (e) {
			health = { healthy: false, details: '', error: String(e) };
		} finally {
			healthLoading = false;
		}
	}

	async function loadProjects() {
		refreshing = true;
		projectsError = null;
		try {
			const res = await fetch('/api/projects');
			if (!res.ok) {
				const body = await res.json().catch(() => ({}));
				throw new Error(body.error ?? `HTTP ${res.status}`);
			}
			projects = (await res.json()) as ComposeProject[];
		} catch (e) {
			projectsError = e instanceof Error ? e.message : String(e);
		} finally {
			projectsLoading = false;
			refreshing = false;
		}
	}

	onMount(() => {
		loadHealth();
		loadProjects();
		healthTimer = setInterval(loadHealth, 10_000);
	});

	onDestroy(() => {
		if (healthTimer) clearInterval(healthTimer);
	});
</script>

<div class="space-y-6">
	<!-- Header -->
	<div class="flex flex-wrap items-end justify-between gap-4">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">Dashboard</h1>
			<p class="text-sm text-muted-foreground">
				Overview of your doco-cd compose deployments
			</p>
		</div>
		<Button variant="outline" size="sm" onclick={loadProjects} disabled={refreshing}>
			<RefreshCw class={refreshing ? 'animate-spin' : ''} />
			Refresh
		</Button>
	</div>

	<!-- Stats grid -->
	<div class="grid gap-4 md:grid-cols-3">
		<Card class="p-5">
			<div class="flex items-start justify-between">
				<div>
					<p class="text-sm font-medium text-muted-foreground">API status</p>
					<div class="mt-2 flex items-center gap-2">
						{#if healthLoading}
							<span class="text-lg font-semibold text-muted-foreground">Checking…</span>
						{:else if health?.healthy}
							<CheckCircle2 class="size-5 text-success" />
							<span class="text-lg font-semibold">Healthy</span>
						{:else}
							<AlertCircle class="size-5 text-destructive" />
							<span class="text-lg font-semibold">Unhealthy</span>
						{/if}
					</div>
					{#if health && !health.healthy && (health.details || health.error)}
						<p class="mt-1 text-xs text-destructive">{health.details || health.error}</p>
					{/if}
				</div>
				<Activity class="size-5 text-muted-foreground" />
			</div>
		</Card>

		<Card class="p-5">
			<div class="flex items-start justify-between">
				<div>
					<p class="text-sm font-medium text-muted-foreground">Projects</p>
					<p class="mt-2 text-2xl font-semibold">{projects.length}</p>
				</div>
				<FolderOpen class="size-5 text-muted-foreground" />
			</div>
		</Card>

		<Card class="p-5">
			<div class="flex items-start justify-between">
				<div>
					<p class="text-sm font-medium text-muted-foreground">Running</p>
					<p class="mt-2 text-2xl font-semibold text-success">
						{projects.filter((p) => (p.Status ?? '').toLowerCase().includes('running')).length}
					</p>
				</div>
				<CheckCircle2 class="size-5 text-muted-foreground" />
			</div>
		</Card>
	</div>

	<!-- Projects list -->
	<Card>
		<div class="flex flex-wrap items-center justify-between gap-3 border-b p-4">
			<div>
				<h2 class="text-lg font-semibold">Compose projects</h2>
				<p class="text-xs text-muted-foreground">All deployments managed by doco-cd</p>
			</div>
			<div class="relative w-full sm:w-64">
				<Search class="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
				<input
					bind:value={query}
					type="search"
					placeholder="Search projects…"
					class="h-9 w-full rounded-md border border-input bg-background pl-8 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				/>
			</div>
		</div>

		{#if projectsLoading}
			<div class="space-y-2 p-6">
				{#each Array(3) as _}
					<div class="h-12 animate-pulse rounded-md bg-muted"></div>
				{/each}
			</div>
		{:else if projectsError}
			<div class="p-6">
				<div class="flex items-start gap-3 rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm">
					<AlertCircle class="size-5 shrink-0 text-destructive" />
					<div>
						<p class="font-medium">Failed to load projects</p>
						<p class="mt-1 text-muted-foreground">{projectsError}</p>
						<p class="mt-2 text-xs text-muted-foreground">
							Check that <code>DOCO_CD_URL</code> and <code>DOCO_CD_API_KEY</code> are set correctly.
						</p>
					</div>
				</div>
			</div>
		{:else if filtered.length === 0}
			<div class="p-12 text-center text-sm text-muted-foreground">
				{projects.length === 0 ? 'No compose projects deployed yet.' : 'No projects match your search.'}
			</div>
		{:else}
			<div class="overflow-x-auto">
				<table class="w-full text-sm">
					<thead class="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
						<tr>
							<th class="px-4 py-3 text-left font-medium">Name</th>
							<th class="px-4 py-3 text-left font-medium">Status</th>
							<th class="px-4 py-3 text-left font-medium">Services</th>
							<th class="px-4 py-3 text-left font-medium">Created</th>
							<th class="px-4 py-3 text-right font-medium">Actions</th>
						</tr>
					</thead>
					<tbody class="divide-y">
						{#each filtered as project (project.Name)}
							<tr class="hover:bg-muted/30">
								<td class="px-4 py-3">
									<a
										href="/projects/{encodeURIComponent(project.Name)}"
										class="font-medium hover:underline"
									>
										{project.Name}
									</a>
									{#if project.ConfigFiles}
										<p class="mt-0.5 truncate text-xs text-muted-foreground" title={project.ConfigFiles}>
											{project.ConfigFiles}
										</p>
									{/if}
								</td>
								<td class="px-4 py-3">
									<StatusBadge status={project.Status} />
								</td>
								<td class="px-4 py-3">
									{#if project.Services && project.Services.length > 0}
										<div class="flex flex-wrap gap-1">
											{#each project.Services.slice(0, 3) as svc}
												<Badge variant="muted">{svc}</Badge>
											{/each}
											{#if project.Services.length > 3}
												<Badge variant="muted">+{project.Services.length - 3}</Badge>
											{/if}
										</div>
									{:else}
										<span class="text-muted-foreground">—</span>
									{/if}
								</td>
								<td class="px-4 py-3 text-muted-foreground">
									{relativeTime(project.Created)}
								</td>
								<td class="px-4 py-3 text-right">
									<a
										href="/projects/{encodeURIComponent(project.Name)}"
										class="text-sm font-medium text-primary hover:underline"
									>
										View →
									</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</Card>
</div>
