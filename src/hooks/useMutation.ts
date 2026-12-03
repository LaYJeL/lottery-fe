import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { getApiErrorMessage } from '../utils/apiErrorMessage';

export type MutationResult<R> = { ok: true; data: R } | { ok: false; error: unknown };

export interface UseMutationReturn<A extends unknown[], R> {
    /** Runs the mutation; never throws, the outcome is in the result and in `error`. */
    run: (...args: A) => Promise<MutationResult<R>>;
    isPending: boolean;
    /** Translated message of the last failure (spec 11.4); cleared when a new run starts. */
    error: string | null;
    setError: (message: string | null) => void;
}

type ErrorFormatter = (err: unknown, t: TFunction) => string;

/**
 * Pending + inline error state for a single write call (form submit, admin action).
 * `formatError` maps failures to text (default `getApiErrorMessage`; admin forms pass `getAdminApiErrorMessage`).
 */
export function useMutation<A extends unknown[], R>(
    mutationFn: (...args: A) => Promise<R>,
    formatError: ErrorFormatter = getApiErrorMessage,
): UseMutationReturn<A, R> {
    const { t } = useTranslation();
    const fnRef = useRef(mutationFn);
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fnRef.current = mutationFn;
    });

    const run = useCallback(async (...args: A): Promise<MutationResult<R>> => {
        setIsPending(true);
        setError(null);
        try {
            const data = await fnRef.current(...args);
            return { ok: true, data };
        } catch (err) {
            setError(formatError(err, t));
            return { ok: false, error: err };
        } finally {
            setIsPending(false);
        }
    }, [formatError, t]);

    return { run, isPending, error, setError };
}
