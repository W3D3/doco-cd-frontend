import { json, error } from '@sveltejs/kit';
import { DocoCdError, docoFetch } from '$lib/server/doco';
import type { ContainerSummary } from '$lib/types';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const containers = await docoFetch<ContainerSummary[]>(
			`/v1/api/project/${encodeURIComponent(params.name)}`
		);
		return json(containers ?? []);
	} catch (err) {
		if (err instanceof DocoCdError) throw error(err.status, err.message);
		throw error(500, (err as Error).message);
	}
};

export const DELETE: RequestHandler = async ({ params, url }) => {
	const volumes = url.searchParams.get('volumes') ?? 'true';
	const images = url.searchParams.get('images') ?? 'false';
	try {
		const result = await docoFetch<string>(`/v1/api/project/${encodeURIComponent(params.name)}`, {
			method: 'DELETE',
			query: { volumes, images }
		});
		return json({ message: result });
	} catch (err) {
		if (err instanceof DocoCdError) throw error(err.status, err.message);
		throw error(500, (err as Error).message);
	}
};
