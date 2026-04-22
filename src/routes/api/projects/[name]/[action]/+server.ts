import { json, error } from '@sveltejs/kit';
import { DocoCdError, docoFetch } from '$lib/server/doco';
import type { ProjectAction } from '$lib/types';
import type { RequestHandler } from './$types';

const ALLOWED: ProjectAction[] = ['start', 'stop', 'restart'];

export const POST: RequestHandler = async ({ params, url }) => {
	const action = params.action as ProjectAction;
	if (!ALLOWED.includes(action)) {
		throw error(400, `Unsupported action: ${action}`);
	}
	const timeout = url.searchParams.get('timeout') ?? undefined;
	try {
		const result = await docoFetch<string>(
			`/v1/api/project/${encodeURIComponent(params.name)}/${action}`,
			{ method: 'POST', query: { timeout } }
		);
		return json({ message: result });
	} catch (err) {
		if (err instanceof DocoCdError) throw error(err.status, err.message);
		throw error(500, (err as Error).message);
	}
};
