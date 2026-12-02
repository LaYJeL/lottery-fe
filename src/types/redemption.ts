// Redemption contract (spec 9.2 / 11.3).

export type RedemptionStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
export type RedemptionBlockReason = 'PHONE_NOT_VERIFIED' | 'ACCOUNT_RESTRICTED' | 'HAS_DEBT' | 'PENDING_EXISTS'
    | 'ACCOUNT_TOO_NEW' | 'INSUFFICIENT_MATURED_POINTS' | 'CAP_REACHED';
export interface RedemptionOptionDto { id: string; code: string; title: string; description: string | null;
    pointsCost: number; faceValue: number; faceCurrency: string; imageUrl: string | null; }
export interface RedemptionEligibilityDto { eligible: boolean; reasons: RedemptionBlockReason[]; eligibleFrom: string | null;
    remainingDailyPoints: number; remainingWeeklyPoints: number; minRedemptionPoints: number; }
export interface CreateRedemptionRequest { optionId: string; }
export interface RedemptionDto { id: string; optionId: string; optionCode: string; optionTitle: string;
    pointsCost: number; faceValue: number; faceCurrency: string; status: RedemptionStatus;
    voucherCode: string | null; fulfillmentReference: string | null; rejectionReason: string | null;
    createdAt: string; decidedAt: string | null; }
