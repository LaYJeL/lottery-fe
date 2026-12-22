import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { RedemptionOptionDto } from '../../types/redemption';
import { useFormatters } from '../../hooks/useFormatters';
import { rewardGoal } from '../../utils/nextReward';
import { HoneycombCard } from '../brand/HoneycombCard';
import { ui } from '../../styles/classes';

interface RedemptionProgressProps {
    available: number;
    options: RedemptionOptionDto[];
    minRedemptionPoints: number;
}

/** The next reward the user cannot afford yet, as a gift card that fills up with the available points. */
export function RedemptionProgress({ available, options, minRedemptionPoints }: RedemptionProgressProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const { next, canRedeemNow } = useMemo(
        () => rewardGoal(options, available, minRedemptionPoints),
        [options, available, minRedemptionPoints],
    );

    return (
        <section className="flex flex-col gap-4" aria-label={t('points.progressLabel')}>
            <HoneycombCard progress={next ? available / next.points : 1} />
            <div>
                <p className="text-sm text-slate-300">{t('points.nextReward')}</p>
                <p className="truncate font-semibold text-white">{next ? next.title ?? t('points.minRedemption') : t('points.readyToRedeem')}</p>
                {next && (
                    <div className="mt-1 flex flex-wrap justify-between gap-x-3 text-sm tabular-nums text-slate-300">
                        <progress className="sr-only" value={Math.max(available, 0)} max={next.points} aria-label={t('points.progressLabel')} />
                        <span>{t('points.progress', { current: fmt.points(Math.min(available, next.points)), target: fmt.points(next.points) })}</span>
                        <span>{t('points.toGo', { points: fmt.points(next.points - available) })}</span>
                    </div>
                )}
            </div>
            {canRedeemNow && <Link to="/redeem" className={ui.primaryLink}>{t('points.redeemCta')}</Link>}
        </section>
    );
}
