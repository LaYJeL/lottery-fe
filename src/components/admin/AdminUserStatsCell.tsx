import { useTranslation } from 'react-i18next';
import type { AdminUserStats } from '../../types/admin';
import { useFormatters } from '../../hooks/useFormatters';
import { reversalRate } from '../../utils/admin';

interface AdminUserStatsCellProps {
    stats: AdminUserStats;
}

/** Fraud-review summary of the requesting user (spec 9.2 `userStats`, 11.6). */
export function AdminUserStatsCell({ stats }: AdminUserStatsCellProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const rate = reversalRate(stats.approvedConversions, stats.reversedConversions);
    const hasDebt = stats.debtPoints > 0;
    const releasedRecently = stats.pointsReleasedLast7Days > 0;

    return (
        <ul className="flex min-w-56 flex-col gap-0.5 text-xs text-slate-300">
            <li>{t('admin.redemptions.stats', { approved: stats.approvedConversions, reversed: stats.reversedConversions })}</li>
            <li>{t('admin.redemptions.underReview', { count: stats.underReviewConversions })}</li>
            <li className={rate > 0 ? 'text-yellow-300' : undefined}>{t('admin.redemptions.reversalRate', { rate: fmt.percent(rate) })}</li>
            <li className={hasDebt ? 'font-semibold text-red-400' : undefined} data-highlight={hasDebt || undefined}>
                {t('admin.redemptions.debt', { points: fmt.points(stats.debtPoints) })}
            </li>
            <li
                className={releasedRecently ? 'w-fit rounded bg-yellow-500/15 px-1.5 font-medium text-yellow-200' : undefined}
                data-highlight={releasedRecently || undefined}
            >
                {t('admin.redemptions.releasedRecently', { points: fmt.points(stats.pointsReleasedLast7Days) })}
            </li>
            <li className="text-slate-400">
                {t('admin.redemptions.balances', { available: fmt.points(stats.availablePoints), pending: fmt.points(stats.pendingPoints) })}
            </li>
            <li className="text-slate-400">{t('admin.redemptions.accountCreated', { date: fmt.dateTime(stats.accountCreatedAt) })}</li>
        </ul>
    );
}
