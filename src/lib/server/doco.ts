/**
 * Server-side helper to call the doco-cd REST API.
 * Configuration via environment variables:
 *   - DOCO_CD_URL    (required) e.g. http://localhost:8080
 *   - DOCO_CD_API_KEY (optional) sent via the `x-api-key` header
 */
import { env } from '$env/dynamic/private';
import type { ApiResponse, ApiError } from '$lib/types';

export class DocoCdError extends Error {
	status: number;
	details?: unknown;
	constructor(message: string, status: number, details?: unknown) {
		super(message);
		this.status = status;
		this.details = details;
	}
}

function baseUrl(): string {
	const u = env.DOCO_CD_URL?.trim();
	if (!u) throw new DocoCdError('DOCO_CD_URL is not configured', 500);
	return u.replace(/\/+$/, '');
}

export async function docoFetch<T = unknown>(
	path: string,
	init: RequestInit & { query?: Record<string, string | number | boolean | undefined> } = {}
): Promise<T> {
	const { query, headers, ...rest } = init;
	const url = new URL(baseUrl() + path);
	if (query) {
		for (const [k, v] of Object.entries(query)) {
			if (v !== undefined) url.searchParams.set(k, String(v));
		}
	}

	const finalHeaders: Record<string, string> = {
		accept: 'application/json',
		...(headers as Record<string, string> | undefined)
	};
	if (env.DOCO_CD_API_KEY) finalHeaders['x-api-key'] = env.DOCO_CD_API_KEY;

	let res: Response;
	try {
		res = await fetch(url, { ...rest, headers: finalHeaders });
	} catch (err) {
		throw new DocoCdError(
			`Failed to reach doco-cd at ${url.origin}: ${(err as Error).message}`,
			502
		);
	}

	const text = await res.text();
	let body: unknown = undefined;
	if (text) {
		try {
			body = JSON.parse(text);
		} catch {
			body = text;
		}
	}

	if (!res.ok) {
		const err = body as ApiError | undefined;
		throw new DocoCdError(err?.error || `doco-cd request failed (${res.status})`, res.status, err);
	}

	// API responses are wrapped in { content, job_id }
	if (body && typeof body === 'object' && 'content' in (body as Record<string, unknown>)) {
		return (body as ApiResponse<T>).content;
	}
	return body as T;
}
