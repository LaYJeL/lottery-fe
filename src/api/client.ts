import keycloak from "../keycloak";
import { maintenanceEvent } from "../utils/maintenanceEvent";
import type { ErrorResponse } from "../types/common";
import { IDEMPOTENCY_HEADER } from "../utils/idempotency";

// const BASE_URL = 'http://localhost:6969'; // Invalid port to force network error
const BASE_URL = import.meta.env.VITE_API_URL || '';

/**
 * Error thrown for every non-OK API response (except 503, which keeps the
 * maintenance-mode behaviour). `code` is the backend `ErrorResponse.error`
 * value (e.g. `INSUFFICIENT_POINTS`) or null when the body is not an ErrorResponse.
 */
export class ApiError extends Error {
    readonly status: number;
    readonly code: string | null;
    readonly retryAfterSeconds: number | null;
    constructor(status: number, code: string | null, message: string, retryAfterSeconds: number | null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = code;
        this.retryAfterSeconds = retryAfterSeconds;
    }
}

/** Parses a `Retry-After` header (delta-seconds or HTTP-date) into whole seconds. */
export function parseRetryAfter(value: string | null): number | null {
    if (value == null) return null;
    const trimmed = value.trim();
    if (trimmed === '') return null;
    if (/^\d+$/.test(trimmed)) return Number(trimmed);
    const date = Date.parse(trimmed);
    if (Number.isNaN(date)) return null;
    return Math.max(0, Math.ceil((date - Date.now()) / 1000));
}

async function toApiError(response: Response): Promise<ApiError> {
    let body: Partial<ErrorResponse> | null = null;
    try {
        const text = await response.text();
        const parsed: unknown = text ? JSON.parse(text) : null;
        if (parsed !== null && typeof parsed === 'object') {
            body = parsed as Partial<ErrorResponse>;
        }
    } catch {
        body = null;
    }
    const code = typeof body?.error === 'string' ? body.error : null;
    const message = typeof body?.message === 'string' && body.message !== '' ? body.message : response.statusText;
    return new ApiError(response.status, code, message, parseRetryAfter(response.headers.get('Retry-After')));
}

export async function authenticatedFetch(endpoint: string, options: RequestInit = {}) {
    if (!keycloak.authenticated) {
        throw new Error("User not authenticated");
    }

    try {
        await keycloak.updateToken(30);
    } catch (error) {
        keycloak.login();
        throw error;
    }

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
        'Authorization': `Bearer ${keycloak.token}`
    };

    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        if (response.status === 503) {
            maintenanceEvent.trigger();
            throw new Error('Service Unavailable');
        }

        if (!response.ok) {
            throw await toApiError(response);
        }

        return response;
    } catch (error) {
        // Check if it's a network error (fetch failed completely)
        // or if we explicitly threw a 503 error above.
        // An idempotent request (X-Idempotency-Key) never switches to the maintenance page:
        // that would unmount the caller and lose the key it must reuse for the retry (spec 8.1, 11.6).
        if (error instanceof TypeError && error.message === "Failed to fetch" && !hasIdempotencyKey(options.headers)) {
            maintenanceEvent.trigger();
        }
        throw error;
    }
}

function hasIdempotencyKey(headers: HeadersInit | undefined): boolean {
    return headers !== undefined && new Headers(headers).has(IDEMPOTENCY_HEADER);
}

/** `authenticatedFetch` + JSON body (undefined for 204 No Content). */
export async function apiRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await authenticatedFetch(endpoint, options);
    if (response.status === 204) {
        return undefined as T;
    }
    return response.json() as Promise<T>;
}
