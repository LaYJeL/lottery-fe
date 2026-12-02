import type { TFunction } from 'i18next';
import i18n from '../i18n';
import { ApiError } from '../api/client';

/**
 * Maps any thrown value to a user-facing, translated message (spec 11.4).
 * Known backend error codes use `errors.codes.<CODE>`; everything else falls
 * back to `errors.unexpected` so raw server/technical text is never shown.
 */
export function getApiErrorMessage(err: unknown, t: TFunction): string {
    if (err instanceof ApiError && err.code) {
        if (err.code === 'RATE_LIMITED') {
            return err.retryAfterSeconds != null
                ? t('errors.codes.RATE_LIMITED', { seconds: err.retryAfterSeconds })
                : t('errors.codes.RATE_LIMITED_GENERIC');
        }
        const key = `errors.codes.${err.code}`;
        if (i18n.exists(key)) {
            return t(key);
        }
    }
    return t('errors.unexpected');
}

/** True when `err` is an ApiError carrying the given backend error code. */
export function hasErrorCode(err: unknown, code: string): boolean {
    return err instanceof ApiError && err.code === code;
}
