import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Gift, PartyPopper } from 'lucide-react';
import type { RedemptionOptionDto } from '../../types/redemption';
import { useFormatters } from '../../hooks/useFormatters';
import { ProgressBar } from '../common/ProgressBar';
import { ui } from '../../styles/classes';

interface RedemptionProgressProps {
    available: number;
    options: RedemptionOptionDto[];
    minRedemptionPoints: number;
}

interface Target {
    title: string;
    points: number;
}

/** Progress from the available balance to the next reward the user cannot afford yet. */
export function RedemptionProgress({ available, options, minRedemptionPoints }: RedemptionProgressProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();

    const { target, canRedeemNow } = useMemo(() => {
        const sorted = [...options].sort((a, b) => a.pointsCost - b.pointsCost);
        const next = sorted.find(option => option.pointsCost > available);
        const affordable = sorted.length > 0 ? sorted[0].pointsCost <= available : available >= minRedemptionPoints;
        const goal: Target | null = next
            ? { title: next.title, points: next.pointsCost }
            : sorted.length === 0 && available < minRedemptionPoints
                ? { title: t('points.minRedemption'), points: minRedemptionPoints }
                : null;
        return { target: goal, canRedeemNow: affordable };
    }, [options, available, minRedemptionPoints, t]);

    return (
        <section className={`${ui.card} flex flex-col gap-4`} aria-label={t('points.progressLabel')}>
            <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600/20 text-purple-300" aria-hidden="true">
                    {target ? <Gift size={20} /> : <PartyPopper size={20} />}
                </span>
                <div className="min-w-0">
                    <p className="text-sm text-slate-400">{t('points.nextReward')}</p>
                    <p className="truncate font-semibold text-white">{target ? target.title : t('points.readyToRedeem')}</p>
                </div>
            </div>
            {target && (
                <div>
                    <ProgressBar value={available} max={target.points} label={t('points.progressLabel')} />
                    <div className="mt-2 flex justify-between gap-2 text-sm">
                        <span className="tabular-nums text-slate-300">
                            {t('points.progress', { current: fmt.points(Math.min(available, target.points)), target: fmt.points(target.points) })}
                        </span>
                        <span className="text-slate-400">{t('points.toGo', { points: fmt.points(target.points - available) })}</span>
                    </div>
                </div>
            )}
            {canRedeemNow && (
                <Link to="/redeem" className={ui.primaryLink}>
                    {t('points.redeemCta')}
                </Link>
            )}
        </section>
    );
}
