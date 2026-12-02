import type { AdminConversionDto, ConversionReviewAction } from '../types/admin';

/** reversed / (approved + reversed); 0 when the user has no decided conversions (spec 11.6). */
export function reversalRate(approved: number, reversed: number): number {
    const decided = approved + reversed;
    return decided > 0 ? reversed / decided : 0;
}

/**
 * Review actions the backend accepts for a conversion in its current state (spec 8.4):
 * `UNDER_REVIEW` → credit / reject; `PENDING`/`APPROVED` flagged `reviewRequired` → apply reversal / dismiss.
 */
export function conversionReviewActions(conversion: Pick<AdminConversionDto, 'status' | 'reviewRequired'>): ConversionReviewAction[] {
    if (conversion.status === 'UNDER_REVIEW') return ['CREDIT', 'REJECT'];
    if (conversion.reviewRequired && (conversion.status === 'PENDING' || conversion.status === 'APPROVED')) {
        return ['APPLY_REVERSAL', 'DISMISS'];
    }
    return [];
}

/** Percent input → fraction without float noise: 14.1 → 0.141 (spec 11.1). */
export const percentToFraction = (percent: number): number => Math.round(percent * 100) / 10000;

/** Fraction → percent for display/editing: 0.3 → 30 (not 30.000000000000004). */
export const fractionToPercent = (fraction: number): number => Math.round(fraction * 10000) / 100;

const IPV4_OCTET = '(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)';
const IPV4 = new RegExp(`^${IPV4_OCTET}(?:\\.${IPV4_OCTET}){3}$`);

function isIpv6(address: string): boolean {
    if (!address.includes(':') || !/^[0-9A-Fa-f:.]+$/.test(address)) return false;
    try {
        // The WHATWG URL parser validates IPv6 literals without any DNS lookup.
        return new URL(`http://[${address}]/`).hostname.startsWith('[');
    } catch {
        return false;
    }
}

/** True for a literal IPv4/IPv6 address or CIDR range (never a hostname), e.g. `20.76.54.40/29`. */
export function isIpOrCidr(entry: string): boolean {
    const parts = entry.trim().split('/');
    if (parts.length > 2) return false;
    const [address, prefix] = parts;
    const prefixOk = (max: number) => prefix === undefined || (/^\d{1,3}$/.test(prefix) && Number(prefix) <= max);
    if (IPV4.test(address)) return prefixOk(32);
    if (isIpv6(address)) return prefixOk(128);
    return false;
}

/** i18n label key of each conversion review action (existing `admin.conversions.*` keys). */
export const REVIEW_ACTION_LABEL: Record<ConversionReviewAction, string> = {
    CREDIT: 'admin.conversions.credit',
    REJECT: 'admin.conversions.reject',
    APPLY_REVERSAL: 'admin.conversions.applyReversal',
    DISMISS: 'admin.conversions.dismiss',
};
