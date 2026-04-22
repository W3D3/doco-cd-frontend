import { json, error } from '@sveltejs/kit';
import { DocoCdError, docoFetch } from '$lib/server/doco';
import type { ComposeProject } from '$lib/types';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const all = url.searchParams.get('all') ?? 'true';
	try {
		const projects = await docoFetch<ComposeProject[]>('/v1/api/projects', { query: { all } });
		return json(projects ?? []);
	} catch (err) {
		if (err instanceof DocoCdError) {
			// 404 from upstream means "no projects" — surface as empty list.
			if (err.status === 404) return json([]);
			throw error(err.status, err.message);
		}
		throw error(500, (err as Error).message);
	}
};
