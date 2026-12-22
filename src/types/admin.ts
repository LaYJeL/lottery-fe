// Admin contract (spec 9.2 / 11.3).

import type { RedemptionOptionDto, RedemptionDto } from './redemption';
import type { UserLevel } from './gamification';
import type { ConversionStatus } from './points';

export type NetworkAdapterType = 'BITLABS' | 'CPX_RESEARCH' | 'GENERIC';
export type NetworkPostbackMode = 'ACTIVE' | 'QUARANTINE' | 'DISABLED';
export type GenericSignatureMode = 'TOKEN' | 'HMAC_SHA256';
export interface GenericPostbackConfig { clickIdParam: string; txnIdParam: string; payoutParam: string | null;
    currencyParam: string | null; statusParam: string | null; approvedValues: string[]; pendingValues: string[];
    reversedValues: string[]; signatureMode: GenericSignatureMode; signatureParam: string; redactParams: string[]; }
export interface NetworkStatsDto { conversions90d: number; reversed90d: number; reversalRate90d: number; }
export interface AdminNetworkDto { id: string; code: string; name: string; adapterType: NetworkAdapterType;
    secretRef: string; secretConfigured: boolean; allowedIps: string[]; payoutCurrency: string;
    platformMargin: number; holdDays: number; maxPayoutPerConversion: number; postbackMode: NetworkPostbackMode;
    active: boolean; postbackConfig: GenericPostbackConfig | null; postbackUrl: string; postbackUrlExample: string | null;
    stats: NetworkStatsDto; createdAt: string; modifiedAt: string; }
export interface CreateNetworkRequest { code: string; name: string; adapterType: NetworkAdapterType; secretRef: string;
    allowedIps: string[]; payoutCurrency: string; platformMargin: number; holdDays: number; maxPayoutPerConversion: number;
    postbackMode: NetworkPostbackMode; active: boolean; postbackConfig: GenericPostbackConfig | null; }
export type UpdateNetworkRequest = Omit<CreateNetworkRequest, 'code' | 'adapterType'>;
export interface AdminOfferDto { id: string; networkId: string; networkCode: string; externalId: string; title: string;
    description: string | null; imageUrl: string | null; trackingUrlTemplate: string; payout: number;
    payoutCurrency: string; rewardPoints: number; maxRewardPoints: number; maxConversionsPerClick: number;
    maxConversionsPerUser: number | null; countryCodes: string[]; active: boolean; sortOrder: number;
    createdAt: string; modifiedAt: string; }
export interface CreateOfferRequest { networkId: string; externalId: string; title: string; description: string | null;
    imageUrl: string | null; trackingUrlTemplate: string; payout: number; rewardPoints: number;
    maxConversionsPerClick: number; maxConversionsPerUser: number | null;
    countryCodes: string[]; active: boolean; sortOrder: number; }
export type UpdateOfferRequest = Omit<CreateOfferRequest, 'networkId' | 'externalId'>;
export interface AdminRedemptionOptionDto extends RedemptionOptionDto { active: boolean; sortOrder: number;
    minPointsCost: number; impliedPointsPerUnit: number; createdAt: string; modifiedAt: string; }
export interface UpsertRedemptionOptionRequest { code: string; title: string; description: string | null;
    pointsCost: number; faceValue: number; faceCurrency: string; imageUrl: string | null; active: boolean; sortOrder: number; }
export interface AdminUserStats { accountCreatedAt: string; approvedConversions: number; reversedConversions: number;
    underReviewConversions: number; pendingPoints: number; availablePoints: number; debtPoints: number;
    lifetimeCreditedPoints: number; pointsReleasedLast7Days: number; }
export interface AdminRedemptionDto extends RedemptionDto { userId: string; userEmail: string | null;
    userPhone: string | null; phoneVerified: boolean; adminNote: string | null; decidedBy: string | null;
    userStats: AdminUserStats; }
export interface ApproveRedemptionRequest { voucherCode: string | null; fulfillmentReference: string | null; adminNote: string | null; }
export interface RejectRedemptionRequest { reason: string; }
export interface PhoneVerificationOverrideRequest { verified: boolean; reason: string; }
export interface AdminPhoneVerificationDto { userId: string; phone: string; phoneVerified: boolean; }
export type ConversionReviewAction = 'CREDIT' | 'REJECT' | 'APPLY_REVERSAL' | 'DISMISS';
export interface AdminConversionDto { id: string; networkCode: string; userId: string; offerId: string | null;
    clickId: string | null; externalTxnId: string; offerName: string | null; payoutAmount: number; payoutCurrency: string;
    marginApplied: number; rewardPoints: number;
    /** Part of `rewardPoints`; the rate, level and streak it was computed from are snapshots. */
    bonusPoints: number; bonusRate: number; levelAtCredit: UserLevel | null; streakAtCredit: number | null;
    status: ConversionStatus; cycle: number; holdUntil: string;
    reviewRequired: boolean; reviewReason: string | null; releaseAttempts: number; createdAt: string;
    approvedAt: string | null; reversedAt: string | null; reversalReason: string | null;
    clawbackPoints: number; debtPoints: number; }
export interface ReviewConversionRequest { action: ConversionReviewAction; note: string; }
