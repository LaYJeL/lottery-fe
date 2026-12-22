// Test data builders (CLAUDE.md 3.13: builders, not ad-hoc literals).
import type { PagedResponse } from '../types/common';
import type { GamificationSummaryDto, LevelDto, OnboardingStepsDto, StreakDto } from '../types/gamification';
import type { OfferDto } from '../types/offers';
import type { ConversionDto, LedgerEntryDto, PointsBalanceDto } from '../types/points';
import type { RedemptionDto, RedemptionEligibilityDto, RedemptionOptionDto } from '../types/redemption';
import type { UserTaskDto } from '../types/task';
import type { UserProfileDto } from '../types/user';
import type {
    AdminConversionDto, AdminNetworkDto, AdminOfferDto, AdminRedemptionDto, AdminRedemptionOptionDto, AdminUserStats,
    GenericPostbackConfig,
} from '../types/admin';

let sequence = 0;
const nextId = (prefix: string) => `${prefix}-${++sequence}`;

export const aPage = <T>(content: T[], overrides: Partial<PagedResponse<T>['page']> = {}): PagedResponse<T> => ({
    content,
    page: { size: 20, number: 0, totalElements: content.length, totalPages: content.length > 0 ? 1 : 0, ...overrides },
});

export const anOffer = (overrides: Partial<OfferDto> = {}): OfferDto => ({
    id: nextId('offer'),
    networkCode: 'admitad',
    title: 'Install the partner app',
    description: 'Install and open the app once.',
    imageUrl: null,
    rewardPoints: 1500,
    countryCodes: ['UA'],
    ...overrides,
});

export const aBalance = (overrides: Partial<PointsBalanceDto> = {}): PointsBalanceDto => ({
    pending: 2100,
    available: 5600,
    reserved: 0,
    debt: 0,
    minRedemptionPoints: 5000,
    ...overrides,
});

export const aLedgerEntry = (overrides: Partial<LedgerEntryDto> = {}): LedgerEntryDto => ({
    id: nextId('entry'),
    transactionId: nextId('txn'),
    transactionType: 'CONVERSION_RELEASE',
    accountType: 'AVAILABLE',
    amount: 700,
    balanceAfter: 5600,
    referenceType: 'CONVERSION',
    referenceId: nextId('conversion'),
    description: null,
    createdAt: '2026-12-02T20:11:38Z',
    ...overrides,
});

export const aConversion = (overrides: Partial<ConversionDto> = {}): ConversionDto => ({
    id: nextId('conversion'),
    networkCode: 'bitlabs',
    networkName: 'BitLabs',
    offerTitle: null,
    rewardPoints: 700,
    bonusPoints: 0,
    status: 'PENDING',
    underReview: false,
    holdUntil: '2027-01-01T20:11:38Z',
    createdAt: '2026-12-02T20:11:38Z',
    approvedAt: null,
    reversedAt: null,
    ...overrides,
});

export const aStreak = (overrides: Partial<StreakDto> = {}): StreakDto => ({
    current: 4,
    longest: 4,
    checkedInToday: false,
    dayEndsAt: '2026-12-02T22:00:00Z',
    bonusRate: 0,
    ...overrides,
});

export const aLevel = (overrides: Partial<LevelDto> = {}): LevelDto => ({
    current: 'SILVER',
    earnedPoints: 15000,
    bonusRate: 0.03,
    next: 'GOLD',
    pointsToNext: 10000,
    progressPercent: 50,
    ...overrides,
});

export const onboardingSteps = (overrides: Partial<OnboardingStepsDto> = {}): OnboardingStepsDto => ({
    profileCompleted: true,
    phoneAdded: true,
    checkedIn: true,
    offerStarted: true,
    rewardEarned: true,
    ...overrides,
});

export const aGamificationSummary = (overrides: Partial<GamificationSummaryDto> = {}): GamificationSummaryDto => ({
    level: aLevel(),
    tiers: [
        { level: 'BRONZE', minPoints: 0, bonusRate: 0 },
        { level: 'SILVER', minPoints: 5000, bonusRate: 0.03 },
        { level: 'GOLD', minPoints: 25000, bonusRate: 0.05 },
    ],
    streak: aStreak(),
    streakMilestones: [{ days: 7, bonusRate: 0.01 }, { days: 30, bonusRate: 0.02 }],
    totalBonusRate: 0.03,
    onboarding: onboardingSteps(),
    ...overrides,
});

export const anOption = (overrides: Partial<RedemptionOptionDto> = {}): RedemptionOptionDto => ({
    id: nextId('option'),
    code: 'GIFT_CARD_UAH_500',
    title: 'Gift card 500 UAH',
    description: null,
    pointsCost: 13000,
    faceValue: 500,
    faceCurrency: 'UAH',
    imageUrl: null,
    ...overrides,
});

export const anEligibility = (overrides: Partial<RedemptionEligibilityDto> = {}): RedemptionEligibilityDto => ({
    eligible: true,
    reasons: [],
    eligibleFrom: null,
    remainingDailyPoints: 50000,
    remainingWeeklyPoints: 100000,
    minRedemptionPoints: 5000,
    ...overrides,
});

export const aRedemption = (overrides: Partial<RedemptionDto> = {}): RedemptionDto => ({
    id: nextId('redemption'),
    optionId: nextId('option'),
    optionCode: 'GIFT_CARD_UAH_500',
    optionTitle: 'Gift card 500 UAH',
    pointsCost: 13000,
    faceValue: 500,
    faceCurrency: 'UAH',
    status: 'PENDING',
    voucherCode: null,
    fulfillmentReference: null,
    rejectionReason: null,
    createdAt: '2026-12-02T20:11:38Z',
    decidedAt: null,
    ...overrides,
});

export const aUserProfile = (overrides: Partial<UserProfileDto> = {}): UserProfileDto => ({
    id: nextId('user'),
    email: 'player@example.com',
    firstName: 'Olena',
    lastName: 'Koval',
    phoneNumber: '+380501234567',
    country: 'UA',
    accountStatus: 'ACTIVE',
    verificationLevel: 'BASIC',
    onboardingStatus: {
        emailVerified: true, phoneVerified: false, emailPresent: true, phonePresent: true,
        firstNamePresent: true, lastNamePresent: true, countryPresent: true, paymentMethodPresent: false,
    },
    reputation: 120,
    balance: 0,
    ticketsPurchased: 0,
    competitionEntries: 0,
    tasksCompleted: 3,
    totalWinnings: 0,
    accountLevel: 'Bronze',
    levelProgress: 20,
    emailNotifications: true,
    createdAt: '2026-10-01T10:00:00Z',
    ...overrides,
});

export const aTask = (overrides: Partial<UserTaskDto> = {}): UserTaskDto => ({
    taskId: nextId('task'),
    title: 'Sign in',
    description: 'Open the app today.',
    category: 'DAILY',
    actionType: 'LOGIN',
    targetCount: 1,
    rewardPoints: 10,
    rewardCurrency: 0,
    currentCount: 1,
    status: 'IN_PROGRESS',
    progressPercentage: 100,
    ...overrides,
});

export const anAdminUserStats = (overrides: Partial<AdminUserStats> = {}): AdminUserStats => ({
    accountCreatedAt: '2026-10-01T10:00:00Z',
    approvedConversions: 12,
    reversedConversions: 1,
    underReviewConversions: 0,
    pendingPoints: 2100,
    availablePoints: 5600,
    debtPoints: 0,
    lifetimeCreditedPoints: 21000,
    pointsReleasedLast7Days: 0,
    ...overrides,
});

export const anAdminRedemption = (overrides: Partial<AdminRedemptionDto> = {}): AdminRedemptionDto => ({
    ...aRedemption(),
    userId: nextId('user'),
    userEmail: 'player@example.com',
    userPhone: '+380*****67',
    phoneVerified: true,
    adminNote: null,
    decidedBy: null,
    userStats: anAdminUserStats(),
    ...overrides,
});

export const anAdminConversion = (overrides: Partial<AdminConversionDto> = {}): AdminConversionDto => ({
    id: nextId('conversion'),
    networkCode: 'bitlabs',
    userId: nextId('user'),
    offerId: null,
    clickId: null,
    externalTxnId: nextId('txn'),
    offerName: null,
    payoutAmount: 1,
    payoutCurrency: 'USD',
    marginApplied: 0.3,
    rewardPoints: 700,
    bonusPoints: 0,
    bonusRate: 0,
    levelAtCredit: 'BRONZE',
    streakAtCredit: 0,
    status: 'PENDING',
    cycle: 0,
    holdUntil: '2027-01-01T20:11:38Z',
    reviewRequired: false,
    reviewReason: null,
    releaseAttempts: 0,
    createdAt: '2026-12-02T20:11:38Z',
    approvedAt: null,
    reversedAt: null,
    reversalReason: null,
    clawbackPoints: 0,
    debtPoints: 0,
    ...overrides,
});

export const aGenericConfig = (overrides: Partial<GenericPostbackConfig> = {}): GenericPostbackConfig => ({
    clickIdParam: 'click_id',
    txnIdParam: 'txn_id',
    payoutParam: 'payout',
    currencyParam: null,
    statusParam: 'status',
    approvedValues: ['approved', '1'],
    pendingValues: ['pending', '0'],
    reversedValues: ['rejected', 'reversed', '-1'],
    signatureMode: 'HMAC_SHA256',
    signatureParam: 'sig',
    redactParams: [],
    ...overrides,
});

export const anAdminNetwork = (overrides: Partial<AdminNetworkDto> = {}): AdminNetworkDto => ({
    id: nextId('network'),
    code: 'admitad',
    name: 'Admitad',
    adapterType: 'GENERIC',
    secretRef: 'admitad',
    secretConfigured: true,
    allowedIps: [],
    payoutCurrency: 'USD',
    platformMargin: 0.3,
    holdDays: 7,
    maxPayoutPerConversion: 50,
    postbackMode: 'ACTIVE',
    active: true,
    postbackConfig: aGenericConfig(),
    postbackUrl: 'https://api.example.com/api/public/postback/admitad',
    postbackUrlExample: 'https://api.example.com/api/public/postback/admitad?click_id={CLICK_ID}&txn_id={TXN_ID}&sig=',
    stats: { conversions90d: 412, reversed90d: 9, reversalRate90d: 0.0218 },
    createdAt: '2026-11-01T10:00:00Z',
    modifiedAt: '2026-11-01T10:00:00Z',
    ...overrides,
});

export const anAdminOffer = (overrides: Partial<AdminOfferDto> = {}): AdminOfferDto => ({
    id: nextId('offer'),
    networkId: nextId('network'),
    networkCode: 'admitad',
    externalId: nextId('ext'),
    title: 'Install the partner app',
    description: null,
    imageUrl: null,
    trackingUrlTemplate: 'https://track.example.com/c?subid={click_id}',
    payout: 2.5,
    payoutCurrency: 'USD',
    rewardPoints: 1750,
    maxRewardPoints: 1750,
    maxConversionsPerClick: 1,
    maxConversionsPerUser: null,
    countryCodes: ['UA'],
    active: true,
    sortOrder: 0,
    createdAt: '2026-11-01T10:00:00Z',
    modifiedAt: '2026-11-01T10:00:00Z',
    ...overrides,
});

export const anAdminOption = (overrides: Partial<AdminRedemptionOptionDto> = {}): AdminRedemptionOptionDto => ({
    ...anOption(),
    active: true,
    sortOrder: 0,
    minPointsCost: 11875,
    impliedPointsPerUnit: 26,
    createdAt: '2026-11-01T10:00:00Z',
    modifiedAt: '2026-11-01T10:00:00Z',
    ...overrides,
});
