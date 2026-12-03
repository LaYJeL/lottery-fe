import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../../keycloak', () => ({
    default: {
        authenticated: true,
        token: 't',
        tokenParsed: { auth_time: Math.floor(Date.now() / 1000) },
        updateToken: vi.fn().mockResolvedValue(true),
        login: vi.fn(),
    },
}));

import { ApiError, apiRequest, authenticatedFetch, parseRetryAfter } from '../client';
import { maintenanceEvent } from '../../utils/maintenanceEvent';

const fetchMock = vi.fn();

function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json', ...headers },
    });
}

describe('api client', () => {
    beforeEach(() => {
        fetchMock.mockReset();
        vi.stubGlobal('fetch', fetchMock);
    });
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('throws ApiError with status, code and message for a non-OK ErrorResponse', async () => {
        fetchMock.mockResolvedValue(jsonResponse(400, {
            timestamp: '2026-12-02T22:11:38.123', status: 400, error: 'INSUFFICIENT_POINTS',
            message: 'Not enough available points', path: '/api/v1/redemptions',
        }));

        const error = await authenticatedFetch('/api/v1/redemptions').catch((e: unknown) => e);

        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({ status: 400, code: 'INSUFFICIENT_POINTS', message: 'Not enough available points', retryAfterSeconds: null });
    });

    it('uses a null code when the body is not JSON', async () => {
        fetchMock.mockResolvedValue(new Response('<html>Bad gateway</html>', { status: 502, statusText: 'Bad Gateway' }));

        const error = await authenticatedFetch('/api/v1/points/balance').catch((e: unknown) => e);

        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({ status: 502, code: null, message: 'Bad Gateway' });
    });

    it('parses Retry-After on 429', async () => {
        fetchMock.mockResolvedValue(jsonResponse(429, { status: 429, error: 'RATE_LIMITED', message: 'Too many', path: '/x' }, { 'Retry-After': '17' }));

        const error = await authenticatedFetch('/x').catch((e: unknown) => e);

        expect(error).toMatchObject({ status: 429, code: 'RATE_LIMITED', retryAfterSeconds: 17 });
    });

    it('still triggers maintenance mode on 503', async () => {
        const listener = vi.fn();
        const unsubscribe = maintenanceEvent.subscribe(listener);
        fetchMock.mockResolvedValue(new Response('', { status: 503 }));

        await expect(authenticatedFetch('/api/v1/offers')).rejects.toThrow('Service Unavailable');

        expect(listener).toHaveBeenCalledTimes(1);
        unsubscribe();
    });

    it('triggers maintenance mode when fetch fails with "Failed to fetch"', async () => {
        const listener = vi.fn();
        const unsubscribe = maintenanceEvent.subscribe(listener);
        fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

        await expect(authenticatedFetch('/api/v1/offers')).rejects.toThrow('Failed to fetch');

        expect(listener).toHaveBeenCalledTimes(1);
        unsubscribe();
    });

    it('rethrows a network error without maintenance mode for a request with X-Idempotency-Key', async () => {
        const listener = vi.fn();
        const unsubscribe = maintenanceEvent.subscribe(listener);
        fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

        const error = await authenticatedFetch('/api/v1/redemptions', {
            method: 'POST',
            headers: { 'x-idempotency-key': 'k-1' },
        }).catch((e: unknown) => e);

        expect(error).toBeInstanceOf(TypeError);
        expect(listener).not.toHaveBeenCalled();
        unsubscribe();
    });

    it('sends the bearer token and merges custom headers', async () => {
        fetchMock.mockResolvedValue(jsonResponse(201, { id: 'r1' }));

        await apiRequest('/api/v1/redemptions', { method: 'POST', headers: { 'X-Idempotency-Key': 'k-1' } });

        const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(init.headers).toMatchObject({ Authorization: 'Bearer t', 'X-Idempotency-Key': 'k-1', 'Content-Type': 'application/json' });
    });

    it('apiRequest returns parsed JSON, and undefined for 204', async () => {
        fetchMock.mockResolvedValueOnce(jsonResponse(200, { available: 5 }));
        await expect(apiRequest('/a')).resolves.toEqual({ available: 5 });

        fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
        await expect(apiRequest('/b')).resolves.toBeUndefined();
    });
});

describe('parseRetryAfter', () => {
    it('handles seconds, HTTP dates, and missing or invalid values', () => {
        expect(parseRetryAfter('30')).toBe(30);
        expect(parseRetryAfter(null)).toBeNull();
        expect(parseRetryAfter('')).toBeNull();
        expect(parseRetryAfter('soon')).toBeNull();
        const inTenSeconds = new Date(Date.now() + 10_000).toUTCString();
        const parsed = parseRetryAfter(inTenSeconds);
        expect(parsed).toBeGreaterThanOrEqual(8);
        expect(parsed).toBeLessThanOrEqual(11);
    });
});
