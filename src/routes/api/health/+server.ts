import { json, error } from '@sveltejs/kit';
import { DocoCdError, docoFetch } from '$lib/server/doco';
import type { HealthStatus } from '$lib/types';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	try {
		const data = await docoFetch<string | { details?: string; error?: string }>('/v1/health');
		const details = typeof data === 'string' ? data : (data?.details ?? 'healthy');
		const result: HealthStatus = { healthy: true, details: String(details) };
		return json(result);
	} catch (err) {
		if (err instanceof DocoCdError) {
			const result: HealthStatus = {
				healthy: false,
				details: 'unhealthy',
				error: err.message
			};
			return json(result, { status: 200 });
		}
		throw error(500, (err as Error).message);
	}
};
