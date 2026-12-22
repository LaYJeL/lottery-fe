import { useTranslation } from 'react-i18next';
import { Badge, type BadgeVariant } from '../ui/Badge';
import type { ConversionDto, ConversionStatus } from '../../types/points';
import { useFormatters } from '../../hooks/useFormatters';

interface ConversionListProps {
    conversions: ConversionDto[];
}

const STATUS_BADGE: Record<ConversionStatus, BadgeVariant> = {
    PENDING: 'warning',
    APPROVED: 'success',
    REVERSED: 'error',
    UNDER_REVIEW: 'default',
    REJECTED: 'error',
};

const VOIDED: ConversionStatus[] = ['REVERSED', 'REJECTED'];

export function ConversionList({ conversions }: ConversionListProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();

    const statusHint = (conversion: ConversionDto): string | null => {
        if (conversion.underReview && conversion.status !== 'UNDER_REVIEW') return t('points.underReview');
        if (conversion.status === 'PENDING') return t('points.availableOn', { date: fmt.dateTime(conversion.holdUntil) });
        return null;
    };

    return (
        <ul className="divide-y divide-white/5">
            {conversions.map(conversion => {
                const hint = statusHint(conversion);
                const voided = VOIDED.includes(conversion.status);
                return (
                    <li key={conversion.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <p className="truncate font-medium text-white">{conversion.offerTitle ?? conversion.networkName}</p>
                            <p className="text-xs text-slate-400">
                                {conversion.offerTitle ? `${conversion.networkName} · ` : ''}{fmt.dateTime(conversion.createdAt)}
                            </p>
                        </div>
                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end sm:gap-1">
                            <span className={`text-lg font-semibold tabular-nums ${voided ? 'text-slate-400 line-through' : 'text-green-400'}`}>
                                {t('offers.reward', { points: fmt.points(conversion.rewardPoints) })}
                            </span>
                            {conversion.bonusPoints > 0 && !voided && (
                                <span className="text-xs tabular-nums text-green-300">
                                    {t('gamification.bonus.included', { points: fmt.points(conversion.bonusPoints) })}
                                </span>
                            )}
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge size="sm" variant={STATUS_BADGE[conversion.status]}>{t(`points.status.${conversion.status}`)}</Badge>
                                {hint && <span className="text-xs text-slate-400">{hint}</span>}
                            </div>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
