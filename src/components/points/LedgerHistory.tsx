import { useTranslation } from 'react-i18next';
import { Badge, type BadgeVariant } from '../ui/Badge';
import type { LedgerEntryDto, PointsAccountType } from '../../types/points';
import { useFormatters } from '../../hooks/useFormatters';
import { amountTone, type AmountTone } from '../../utils/ledger';

interface LedgerHistoryProps {
    entries: LedgerEntryDto[];
}

const ACCOUNT_BADGE: Record<PointsAccountType, BadgeVariant> = {
    PENDING: 'warning',
    AVAILABLE: 'success',
    REDEEM_RESERVED: 'info',
    DEBT: 'error',
};

const TONE_CLASS: Record<AmountTone, string> = {
    positive: 'text-green-400',
    negative: 'text-red-400',
    neutral: 'text-slate-300',
};

export function LedgerHistory({ entries }: LedgerHistoryProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    return (
        <ul className="divide-y divide-white/5">
            {entries.map(entry => {
                const tone = amountTone(entry);
                const balanceText = entry.accountType === 'DEBT'
                    ? t('points.owedAfter', { points: fmt.points(entry.balanceAfter) })
                    : t('points.balanceAfter', { points: fmt.points(entry.balanceAfter) });
                return (
                    <li key={entry.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium text-white">{t(`points.txType.${entry.transactionType}`)}</span>
                                <Badge size="sm" variant={ACCOUNT_BADGE[entry.accountType]}>{t(`points.account.${entry.accountType}`)}</Badge>
                            </div>
                            {entry.description && <p className="mt-0.5 truncate text-sm text-slate-400">{entry.description}</p>}
                            <p className="mt-0.5 text-xs text-slate-500">{fmt.dateTime(entry.createdAt)}</p>
                        </div>
                        <div className="shrink-0 text-left sm:text-right">
                            <p className={`text-lg font-semibold tabular-nums ${TONE_CLASS[tone]}`} data-tone={tone}>
                                {fmt.signedPoints(entry.amount)}
                            </p>
                            <p className="text-xs text-slate-400">{balanceText}</p>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
