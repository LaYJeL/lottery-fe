import type { LedgerEntryDto } from '../types/points';

export type AmountTone = 'positive' | 'negative' | 'neutral';

/**
 * Colour tone of a ledger amount. DEBT rows are inverted: a positive amount
 * means the owed points increased, which is bad for the user (spec 6.7, 11.6).
 */
export function amountTone(entry: Pick<LedgerEntryDto, 'accountType' | 'amount'>): AmountTone {
    if (entry.amount === 0) return 'neutral';
    const good = entry.accountType === 'DEBT' ? entry.amount < 0 : entry.amount > 0;
    return good ? 'positive' : 'negative';
}
