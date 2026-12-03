import { useCallback, useEffect, useRef } from 'react';
import { focusPageFallback, isFocusLost } from '../utils/focus';

/**
 * After an action that refreshes a list, the row button that opened the dialog may be
 * gone once the new data renders, which drops focus to `<body>`. Call the returned
 * function before reloading: when the next `data` arrives and focus was lost, focus
 * moves to the page heading (spec 11.1 focus management).
 */
export function useRefocusAfterRefresh(data: unknown): () => void {
    const pending = useRef(false);

    useEffect(() => {
        if (!pending.current) return;
        pending.current = false;
        if (isFocusLost()) focusPageFallback();
    }, [data]);

    return useCallback(() => {
        pending.current = true;
    }, []);
}
