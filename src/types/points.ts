// Points ledger contract (spec 9.2 / 11.3).

export type PointsAccountType = 'PENDING' | 'AVAILABLE' | 'REDEEM_RESERVED' | 'DEBT';
export type LedgerTransactionType =
    | 'CONVERSION_PENDING_CREDIT' | 'CONVERSION_RELEASE' | 'CONVERSION_REVERSAL_PENDING'
    | 'CONVERSION_REVERSAL_CLAWBACK' | 'CONVERSION_REINSTATE_CREDIT'
    | 'REDEMPTION_RESERVE' | 'REDEMPTION_FULFILL' | 'REDEMPTION_RELEASE';
export type LedgerReferenceType = 'CONVERSION' | 'REDEMPTION';
export type ConversionStatus = 'PENDING' | 'APPROVED' | 'REVERSED' | 'UNDER_REVIEW' | 'REJECTED';
export interface PointsBalanceDto { pending: number; available: number; reserved: number; debt: number; minRedemptionPoints: number; }
/** For `accountType = 'DEBT'` a positive amount means "owed increased" and `balanceAfter` is the owed amount (spec 6.7). */
export interface LedgerEntryDto { id: string; transactionId: string; transactionType: LedgerTransactionType;
    accountType: PointsAccountType; amount: number; balanceAfter: number; referenceType: LedgerReferenceType;
    referenceId: string; description: string | null; createdAt: string; }
export interface ConversionDto { id: string; networkCode: string; networkName: string; offerTitle: string | null;
    /** Level and streak bonus, already included in `rewardPoints`. */
    bonusPoints: number;
    rewardPoints: number; status: ConversionStatus; underReview: boolean; holdUntil: string; createdAt: string;
    approvedAt: string | null; reversedAt: string | null; }
