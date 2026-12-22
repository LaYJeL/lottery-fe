import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { GamificationSummaryDto } from '../../types/gamification';
import { useFormatters } from '../../hooks/useFormatters';
import { ui } from '../../styles/classes';
import { LevelRail } from './LevelRail';

interface LevelCardProps {
    summary: GamificationSummaryDto;
}

/** Current level, the way to the next one and the bonus it gives. */
export function LevelCard({ summary }: LevelCardProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const titleId = useId();
    const { level, streak, tiers, totalBonusRate } = summary;
    const nextTier = tiers.find(tier => tier.level === level.next);

    return (
        <section className={`${ui.card} flex h-full flex-col gap-6`} aria-labelledby={titleId}>
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                <div>
                    <h2 id={titleId} className="text-xl font-semibold text-white">
                        {t('gamification.level.title', { level: t(`gamification.levels.${level.current}`) })}
                    </h2>
                    <p className="mt-1 text-sm tabular-nums text-slate-400">{t('gamification.level.earned', { points: fmt.points(level.earnedPoints) })}</p>
                </div>
                {totalBonusRate > 0 && (
                    <div className="sm:text-right">
                        <p className="font-semibold text-green-300">{t('gamification.bonus.total', { percent: fmt.percent(totalBonusRate) })}</p>
                        {level.bonusRate > 0 && streak.bonusRate > 0 && (
                            <p className="mt-1 text-sm text-slate-400">
                                {t('gamification.bonus.parts', { level: fmt.percent(level.bonusRate), streak: fmt.percent(streak.bonusRate) })}
                            </p>
                        )}
                    </div>
                )}
            </div>
            <div className="my-auto"><LevelRail level={level} tiers={tiers} /></div>
            <p className="text-sm text-slate-300">
                {level.next && level.pointsToNext !== null
                    ? t('gamification.level.toNext', { points: fmt.points(level.pointsToNext), level: t(`gamification.levels.${level.next}`) })
                    : t('gamification.level.top')}
                {nextTier && nextTier.bonusRate > 0 && ` ${t('gamification.level.nextBonus', { percent: fmt.percent(nextTier.bonusRate) })}`}
            </p>
        </section>
    );
}
