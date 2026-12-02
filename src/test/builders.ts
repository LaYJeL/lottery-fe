// Test data builders (CLAUDE.md 3.13: builders, not ad-hoc literals).
import type { PagedResponse } from '../types/common';
import type { OfferDto } from '../types/offers';
import type { ConversionDto, LedgerEntryDto, PointsBalanceDto } from '../types/points';
import type { RedemptionDto, RedemptionEligibilityDto, RedemptionOptionDto } from '../types/redemption';
import type { UserProfileDto } from '../types/user';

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
    status: 'PENDING',
    underReview: false,
    holdUntil: '2027-01-01T20:11:38Z',
    createdAt: '2026-12-02T20:11:38Z',
    approvedAt: null,
    reversedAt: null,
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
