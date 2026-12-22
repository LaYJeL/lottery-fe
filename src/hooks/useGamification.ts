import { useCallback, useState } from 'react';
import { gamificationService } from '../api/gamificationService';
import type { GamificationSummaryDto } from '../types/gamification';
import { useApiQuery } from './useApiQuery';
import { useMutation } from './useMutation';

export interface UseGamificationReturn {
    summary: GamificationSummaryDto | null;
    /** Error of the summary request. */
    error: unknown;
    reload: () => void;
    checkIn: () => Promise<void>;
    isCheckingIn: boolean;
    /** The user has checked in since the page was opened. */
    isJustChecked: boolean;
    /** Translated message of a failed check-in. */
    checkInError: string | null;
}

/** Level, streak and first steps of the current user, updated in place by the daily check-in. */
export function useGamification(): UseGamificationReturn {
    const query = useApiQuery(gamificationService.getSummary, 'gamification');
    const { run, isPending, error: checkInError } = useMutation(gamificationService.checkIn);
    const [updated, setUpdated] = useState<GamificationSummaryDto | null>(null);

    const checkIn = useCallback(async () => {
        const result = await run();
        if (result.ok) setUpdated(result.data);
    }, [run]);

    return {
        summary: updated ?? query.data,
        error: query.error,
        reload: query.reload,
        checkIn,
        isCheckingIn: isPending,
        isJustChecked: updated !== null,
        checkInError,
    };
}
