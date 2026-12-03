import { describe, it, expect } from 'vitest';
import { conversionReviewActions, fractionToPercent, isIpOrCidr, percentToFraction, reversalRate } from '../admin';
import { formatPercent } from '../format';

describe('admin utils', () => {
    it('converts margin percent to fraction without float noise', () => {
        expect(percentToFraction(14.1)).toBe(0.141);
        expect(percentToFraction(30)).toBe(0.3);
        expect(percentToFraction(0)).toBe(0);
        expect(fractionToPercent(0.3)).toBe(30);
        expect(fractionToPercent(0.141)).toBe(14.1);
    });

    it('accepts literal IPv4/IPv6 addresses and CIDR ranges only', () => {
        for (const valid of ['18.199.243.90', '20.76.54.40/29', '0.0.0.0/0', '2001:db8::1', '2001:db8::/32', '::1']) {
            expect(isIpOrCidr(valid)).toBe(true);
        }
        for (const invalid of ['example.com', '256.1.1.1', '10.0.0.1/33', '1.2.3', '2001:db8::/129', '10.0.0.1/8/8', '', 'localhost']) {
            expect(isIpOrCidr(invalid)).toBe(false);
        }
    });

    it('offers review actions per conversion state (spec 8.4)', () => {
        expect(conversionReviewActions({ status: 'UNDER_REVIEW', reviewRequired: false })).toEqual(['CREDIT', 'REJECT']);
        expect(conversionReviewActions({ status: 'PENDING', reviewRequired: true })).toEqual(['APPLY_REVERSAL', 'DISMISS']);
        expect(conversionReviewActions({ status: 'APPROVED', reviewRequired: true })).toEqual(['APPLY_REVERSAL', 'DISMISS']);
        expect(conversionReviewActions({ status: 'APPROVED', reviewRequired: false })).toEqual([]);
        expect(conversionReviewActions({ status: 'REVERSED', reviewRequired: true })).toEqual([]);
    });

    it('computes the reversal rate as reversed / (approved + reversed)', () => {
        expect(reversalRate(3, 1)).toBe(0.25);
        expect(reversalRate(0, 0)).toBe(0);
        expect(formatPercent(0.0218, 'en')).toBe('2.2%');
    });
});
