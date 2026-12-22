import { describe, it, expect } from 'vitest';
import { lastWeek, nextMilestone, railFill } from '../gamification';
import { aLevel, aStreak } from '../../test/builders';

describe('railFill', () => {
    it('fills passed parts, shows the progress of the current one and leaves later ones empty', () => {
        expect(railFill(aLevel({ current: 'BRONZE', progressPercent: 30 }), 'BRONZE')).toBe(30);
        expect(railFill(aLevel({ current: 'BRONZE', progressPercent: 30 }), 'SILVER')).toBe(0);
        expect(railFill(aLevel({ current: 'SILVER', progressPercent: 50 }), 'BRONZE')).toBe(100);
        expect(railFill(aLevel({ current: 'GOLD', progressPercent: 100 }), 'SILVER')).toBe(100);
    });
});

describe('lastWeek', () => {
    it('counts back from today when today is checked in', () => {
        expect(lastWeek(aStreak({ current: 3, checkedInToday: true }))).toEqual([false, false, false, false, true, true, true]);
    });

    it('counts back from yesterday while today is open', () => {
        expect(lastWeek(aStreak({ current: 3, checkedInToday: false }))).toEqual([false, false, false, true, true, true, false]);
    });

    it('is empty without a streak and full with a long one', () => {
        expect(lastWeek(aStreak({ current: 0, checkedInToday: false }))).toEqual(Array(7).fill(false));
        expect(lastWeek(aStreak({ current: 40, checkedInToday: true }))).toEqual(Array(7).fill(true));
    });
});

describe('nextMilestone', () => {
    const milestones = [{ days: 7, bonusRate: 0.01 }, { days: 30, bonusRate: 0.02 }];

    it('returns the first longer milestone, or null after the last one', () => {
        expect(nextMilestone(aStreak({ current: 6 }), milestones)?.days).toBe(7);
        expect(nextMilestone(aStreak({ current: 7 }), milestones)?.days).toBe(30);
        expect(nextMilestone(aStreak({ current: 30 }), milestones)).toBeNull();
    });

    it('returns null while bonuses are switched off', () => {
        expect(nextMilestone(aStreak({ current: 1 }), milestones.map(m => ({ ...m, bonusRate: 0 })))).toBeNull();
    });
});
