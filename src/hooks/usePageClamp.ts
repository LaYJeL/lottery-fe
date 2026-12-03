import { useEffect } from 'react';
import type { PagedResponse } from '../types/common';

/** Last valid page index when `page` is past the end of a non-empty result, else null. */
export function pageOutOfRange(data: PagedResponse<unknown> | null, page: number): number | null {
    if (!data || data.content.length > 0 || page <= 0) return null;
    const { totalPages } = data.page;
    return totalPages > 0 && page >= totalPages ? totalPages - 1 : null;
}

/**
 * Moves back to the last page when the current page fell past the end, e.g. after
 * an admin action removed the last row of a filtered queue's final page. Without it
 * the page would show the empty state with no pager, although earlier pages hold rows.
 * Only a finished request is checked, so a stale result never drives the page.
 * Returns true while it is moving back (render a loader instead of the empty state).
 */
export function usePageClamp(
    data: PagedResponse<unknown> | null,
    isLoading: boolean,
    page: number,
    setPage: (page: number) => void,
): boolean {
    const target = isLoading ? null : pageOutOfRange(data, page);
    useEffect(() => {
        if (target !== null) setPage(target);
    }, [target, setPage]);
    return target !== null;
}
