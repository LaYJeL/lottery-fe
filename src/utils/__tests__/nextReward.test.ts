import { describe, it, expect } from 'vitest';
import { anOption } from '../../test/builders';
import { rewardGoal } from '../nextReward';

describe('rewardGoal', () => {
    const options = [anOption({ title: 'Big', pointsCost: 13000 }), anOption({ title: 'Small', pointsCost: 5000 })];

    it('aims at the cheapest reward that is still out of reach', () => {
        expect(rewardGoal(options, 3400, 5000)).toEqual({ next: { title: 'Small', points: 5000 }, canRedeemNow: false });
        expect(rewardGoal(options, 5000, 5000)).toEqual({ next: { title: 'Big', points: 13000 }, canRedeemNow: true });
    });

    it('has no goal when every reward is affordable', () => {
        expect(rewardGoal(options, 20000, 5000)).toEqual({ next: null, canRedeemNow: true });
    });

    it('falls back to the minimum redemption without rewards', () => {
        expect(rewardGoal([], 1200, 5000)).toEqual({ next: { title: null, points: 5000 }, canRedeemNow: false });
        expect(rewardGoal([], 5000, 5000)).toEqual({ next: null, canRedeemNow: true });
    });
});
