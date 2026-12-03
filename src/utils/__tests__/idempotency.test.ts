import { describe, it, expect, vi, afterEach } from 'vitest';
import { newIdempotencyKey, randomUuidV4 } from '../idempotency';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('idempotency keys', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('newIdempotencyKey returns a UUID v4 within the backend key format', () => {
        const key = newIdempotencyKey();
        expect(key).toMatch(UUID_V4);
        expect(key).toMatch(/^[A-Za-z0-9_-]{8,128}$/);
    });

    it('randomUuidV4 builds distinct UUID v4 values from getRandomValues', () => {
        const a = randomUuidV4();
        const b = randomUuidV4();
        expect(a).toMatch(UUID_V4);
        expect(b).toMatch(UUID_V4);
        expect(a).not.toBe(b);
    });

    it('falls back to getRandomValues when randomUUID is unavailable (insecure context)', () => {
        const original = crypto.randomUUID;
        Object.defineProperty(crypto, 'randomUUID', { value: undefined, configurable: true, writable: true });
        try {
            expect(newIdempotencyKey()).toMatch(UUID_V4);
        } finally {
            Object.defineProperty(crypto, 'randomUUID', { value: original, configurable: true, writable: true });
        }
    });
});
