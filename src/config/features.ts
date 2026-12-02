/**
 * Build-time feature flags (spec 11.2).
 * `legacyMoney` re-enables the frozen money features (lotteries, competitions,
 * wallet deposit/withdraw/payment methods and every legacy balance display).
 * Unset → false.
 */
export const features = {
    legacyMoney: import.meta.env.VITE_FEATURE_LEGACY_MONEY === 'true',
} as const;
