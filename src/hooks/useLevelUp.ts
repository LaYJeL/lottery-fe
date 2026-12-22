import { useCallback, useEffect, useMemo, useState } from 'react';
import type { UserLevel } from '../types/gamification';
import { LEVELS, levelRank } from '../utils/gamification';

export interface UseLevelUpReturn {
    /** The newly reached level to celebrate, or `null`. */
    reached: UserLevel | null;
    dismiss: () => void;
}

const storageKey = (userId: string) => `level-seen:${userId}`;

function readSeen(userId: string): UserLevel | null {
    try {
        const stored = window.localStorage.getItem(storageKey(userId));
        return LEVELS.find(level => level === stored) ?? null;
    } catch {
        return null;
    }
}

function writeSeen(userId: string, level: UserLevel): void {
    try {
        window.localStorage.setItem(storageKey(userId), level);
    } catch {
        // Storage is blocked: the level is just not remembered on this device.
    }
}

/**
 * Tells once per device when the user reaches a level above the highest one seen there. A first visit only remembers
 * the level, and a level lost through a reversed reward is not celebrated again.
 */
export function useLevelUp(userId: string, level: UserLevel): UseLevelUpReturn {
    const seen = useMemo(() => readSeen(userId), [userId]);
    const [isDismissed, setIsDismissed] = useState(false);

    useEffect(() => {
        if (seen === null) writeSeen(userId, level);
    }, [seen, userId, level]);

    const isNew = seen !== null && levelRank(level) > levelRank(seen);
    const dismiss = useCallback(() => {
        writeSeen(userId, level);
        setIsDismissed(true);
    }, [userId, level]);

    return { reached: isNew && !isDismissed ? level : null, dismiss };
}
