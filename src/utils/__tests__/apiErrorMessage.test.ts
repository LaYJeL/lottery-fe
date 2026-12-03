import { describe, it, expect, vi } from 'vitest';
import i18n from '../../i18n';

vi.mock('../../keycloak', () => ({ default: { authenticated: true } }));

import { ApiError } from '../../api/client';
import { getApiErrorMessage } from '../apiErrorMessage';

const t = i18n.t.bind(i18n);

describe('getApiErrorMessage', () => {
    it('translates a known error code', () => {
        expect(getApiErrorMessage(new ApiError(400, 'INSUFFICIENT_POINTS', 'raw', null), t))
            .toBe("You don't have enough available points.");
    });

    it('interpolates the Retry-After seconds for RATE_LIMITED', () => {
        expect(getApiErrorMessage(new ApiError(429, 'RATE_LIMITED', 'raw', 42), t))
            .toBe('Too many requests. Try again in 42 s.');
    });

    it('uses the generic text for RATE_LIMITED without Retry-After', () => {
        expect(getApiErrorMessage(new ApiError(429, 'RATE_LIMITED', 'raw', null), t))
            .toBe('Too many requests. Please try again later.');
    });

    it('falls back to errors.unexpected for unknown codes and non-API errors', () => {
        const unexpected = 'Something went wrong. Please try again.';
        expect(getApiErrorMessage(new ApiError(500, 'SOMETHING_NEW', 'raw', null), t)).toBe(unexpected);
        expect(getApiErrorMessage(new ApiError(502, null, 'Bad Gateway', null), t)).toBe(unexpected);
        expect(getApiErrorMessage(new TypeError('Failed to fetch'), t)).toBe(unexpected);
        expect(getApiErrorMessage('boom', t)).toBe(unexpected);
    });
});
