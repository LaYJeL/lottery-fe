import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseApiQueryReturn<T> {
    /** Last successful result; kept while a reload is in flight. */
    data: T | null;
    /** Error of the latest finished request (cleared while reloading). */
    error: unknown;
    isLoading: boolean;
    reload: () => void;
}

interface QueryResult<T> {
    requestKey: string;
    data: T | null;
    error: unknown;
}

/**
 * Runs `fetcher` whenever `key` changes (or `reload()` is called) and tracks
 * loading/error state. Loading is derived from the request key instead of
 * being set synchronously inside the effect, and late responses of a
 * superseded request are ignored.
 */
export function useApiQuery<T>(fetcher: () => Promise<T>, key: string, enabled = true): UseApiQueryReturn<T> {
    const fetcherRef = useRef(fetcher);
    const [version, setVersion] = useState(0);
    const [result, setResult] = useState<QueryResult<T> | null>(null);
    const requestKey = `${key}#${version}`;

    useEffect(() => {
        fetcherRef.current = fetcher;
    });

    useEffect(() => {
        if (!enabled) return;
        let cancelled = false;
        fetcherRef.current().then(
            data => { if (!cancelled) setResult({ requestKey, data, error: null }); },
            (error: unknown) => { if (!cancelled) setResult({ requestKey, data: null, error }); },
        );
        return () => { cancelled = true; };
    }, [requestKey, enabled]);

    const reload = useCallback(() => setVersion(v => v + 1), []);
    const isLoading = enabled && result?.requestKey !== requestKey;

    return {
        data: result?.data ?? null,
        error: isLoading ? null : result?.error ?? null,
        isLoading,
        reload,
    };
}
