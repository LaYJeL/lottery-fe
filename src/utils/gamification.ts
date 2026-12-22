import type { LevelDto, StreakDto, StreakMilestoneDto, UserLevel } from '../types/gamification';

/** Lowest level first. */
export const LEVELS: readonly UserLevel[] = ['BRONZE', 'SILVER', 'GOLD'];

export const WEEK_DAYS = 7;

export const levelRank = (level: UserLevel): number => LEVELS.indexOf(level);

/** Fill (0–100) of the rail between `from` and the level after it. */
export function railFill(level: LevelDto, from: UserLevel): number {
    const diff = levelRank(level.current) - levelRank(from);
    if (diff > 0) return 100;
    return diff === 0 ? level.progressPercent : 0;
}

/** Whether each of the last seven days was checked in, oldest first; the last item is today. */
export function lastWeek(streak: StreakDto): boolean[] {
    const newestCheckIn = streak.checkedInToday ? 0 : 1;
    return Array.from({ length: WEEK_DAYS }, (_, index) => {
        const daysAgo = WEEK_DAYS - 1 - index;
        return daysAgo >= newestCheckIn && daysAgo < newestCheckIn + streak.current;
    });
}

/** The next streak length that raises the bonus; `null` when all are reached or bonuses are switched off. */
export function nextMilestone(streak: StreakDto, milestones: StreakMilestoneDto[]): StreakMilestoneDto | null {
    return milestones.find(milestone => milestone.days > streak.current && milestone.bonusRate > 0) ?? null;
}
