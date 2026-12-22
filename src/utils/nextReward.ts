import type { RedemptionOptionDto } from '../types/redemption';

export interface NextReward {
    /** Without a title the target is the smallest amount that can be exchanged. */
    title: string | null;
    points: number;
}

export interface RewardGoal {
    /** The cheapest reward the user cannot afford yet; `null` when nothing is left to save for. */
    next: NextReward | null;
    canRedeemNow: boolean;
}

export function rewardGoal(options: RedemptionOptionDto[], available: number, minRedemptionPoints: number): RewardGoal {
    if (options.length === 0) {
        const canRedeemNow = available >= minRedemptionPoints;
        return { next: canRedeemNow ? null : { title: null, points: minRedemptionPoints }, canRedeemNow };
    }
    const sorted = [...options].sort((a, b) => a.pointsCost - b.pointsCost);
    const next = sorted.find(option => option.pointsCost > available);
    return {
        next: next ? { title: next.title, points: next.pointsCost } : null,
        canRedeemNow: sorted[0].pointsCost <= available,
    };
}
