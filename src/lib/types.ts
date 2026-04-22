/**
 * Type definitions for the doco-cd REST API.
 *
 * These mirror the upstream Go types returned by `compose.NewComposeService().List()`
 * (`api.Stack`) and `service.Ps()` (`api.ContainerSummary`). Field names use the
 * lower-case JSON tag names produced by the docker compose library.
 *
 * See: https://doco.cd/latest/Endpoints/REST-API/
 */

export type ApiResponse<T> = {
	content: T;
	job_id?: string;
};

export type ApiError = {
	error: string;
	content?: unknown;
	job_id?: string;
};

export type HealthStatus = {
	healthy: boolean;
	details: string;
	error?: string;
};

/** Mirrors docker compose `api.Stack`. */
export type ComposeProject = {
	ID?: string;
	Name: string;
	Status: string;
	ConfigFiles?: string;
	Reason?: string;
	Services?: string[] | null;
	Created?: string;
};

/** Mirrors docker compose `api.ContainerSummary`. */
export type ContainerSummary = {
	ID: string;
	Name: string;
	Image: string;
	Command?: string;
	Project: string;
	Service: string;
	Created?: number;
	State: string;
	Status: string;
	Health?: string;
	ExitCode?: number;
	Publishers?: PortPublisher[] | null;
	Labels?: Record<string, string>;
};

export type PortPublisher = {
	URL?: string;
	TargetPort: number;
	PublishedPort: number;
	Protocol: string;
};

export type ProjectAction = 'start' | 'stop' | 'restart';
