// Levels, daily streak and first steps (GET /api/v1/gamification/me). Rates are fractions: 0.03 = +3%.

export type UserLevel = 'BRONZE' | 'SILVER' | 'GOLD';

export interface LevelDto {
    current: UserLevel;
    earnedPoints: number;
    bonusRate: number;
    /** `null` at the highest level, like `pointsToNext`. */
    next: UserLevel | null;
    pointsToNext: number | null;
    progressPercent: number;
}

export interface LevelTierDto {
    level: UserLevel;
    minPoints: number;
    bonusRate: number;
}

export interface StreakDto {
    current: number;
    longest: number;
    checkedInToday: boolean;
    /** When the current check-in day ends: the next check-in opens, and a missed day ends the streak. */
    dayEndsAt: string;
    bonusRate: number;
}

export interface StreakMilestoneDto {
    days: number;
    bonusRate: number;
}

export interface OnboardingStepsDto {
    profileCompleted: boolean;
    phoneAdded: boolean;
    checkedIn: boolean;
    offerStarted: boolean;
    rewardEarned: boolean;
}

export interface GamificationSummaryDto {
    level: LevelDto;
    /** Lowest level first. */
    tiers: LevelTierDto[];
    streak: StreakDto;
    /** Shortest first. */
    streakMilestones: StreakMilestoneDto[];
    /** Level + streak bonus the next reward gets. */
    totalBonusRate: number;
    onboarding: OnboardingStepsDto;
}
