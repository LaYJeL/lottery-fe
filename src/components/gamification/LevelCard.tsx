import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { GamificationSummaryDto } from '../../types/gamification';
import { useFormatters } from '../../hooks/useFormatters';
import { ui } from '../../styles/classes';
import { LevelRail } from './LevelRail';

interface LevelCardProps {
    summary: GamificationSummaryDto;
}

/** Current level, the way to the next one and the bonus it gives; in one row where the card is wide enough. */
export function LevelCard({ summary }: LevelCardProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const titleId = useId();
    const { level, streak, tiers, totalBonusRate } = summary;
    const nextTier = tiers.find(tier => tier.level === level.next);

    return (
        <section className={`${ui.card} @container h-full`} aria-labelledby={titleId}>
            <div className="flex h-full flex-col gap-x-10 gap-y-6 @3xl:flex-row @3xl:items-center">
                <div className="shrink-0 @3xl:w-60">
                    <h2 id={titleId} className="text-xl font-semibold text-white">
                        {t('gamification.level.title', { level: t(`gamification.levels.${level.current}`) })}
                    </h2>
                    <p className="mt-1 text-sm tabular-nums text-slate-400">{t('gamification.level.earned', { points: fmt.points(level.earnedPoints) })}</p>
                    {totalBonusRate > 0 && (
                        <div className="mt-3">
                            <p className="font-semibold text-green-300">{t('gamification.bonus.total', { percent: fmt.percent(totalBonusRate) })}</p>
                            {level.bonusRate > 0 && streak.bonusRate > 0 && (
                                <p className="text-sm text-slate-400">
                                    {t('gamification.bonus.parts', { level: fmt.percent(level.bonusRate), streak: fmt.percent(streak.bonusRate) })}
                                </p>
                            )}
                        </div>
                    )}
                </div>
                <div className="my-auto min-w-0 flex-1">
                    <LevelRail level={level} tiers={tiers} />
                    <p className="mt-5 text-sm text-slate-300 @3xl:text-center">
                        {level.next && level.pointsToNext !== null
                            ? t('gamification.level.toNext', { points: fmt.points(level.pointsToNext), level: t(`gamification.levels.${level.next}`) })
                            : t('gamification.level.top')}
                        {nextTier && nextTier.bonusRate > 0 && ` ${t('gamification.level.nextBonus', { percent: fmt.percent(nextTier.bonusRate) })}`}
                    </p>
                </div>
            </div>
        </section>
    );
}
