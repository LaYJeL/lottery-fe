import type { RedemptionEligibilityDto, RedemptionOptionDto } from '../types/redemption';

export type OptionBlockReason = 'insufficient' | 'capRemaining' | 'notEligible';

/**
 * Why an option cannot be redeemed right now (spec 11.6), or null when it can.
 * Missing eligibility (still loading or failed) blocks the option; the backend re-checks everything anyway.
 */
export function optionBlockReason(
    option: Pick<RedemptionOptionDto, 'pointsCost'>,
    available: number,
    eligibility: RedemptionEligibilityDto | null,
): OptionBlockReason | null {
    if (available < option.pointsCost) return 'insufficient';
    if (eligibility && option.pointsCost > Math.min(eligibility.remainingDailyPoints, eligibility.remainingWeeklyPoints)) {
        return 'capRemaining';
    }
    if (!eligibility || !eligibility.eligible) return 'notEligible';
    return null;
}
