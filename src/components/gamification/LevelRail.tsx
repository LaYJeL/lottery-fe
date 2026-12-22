import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import type { LevelDto, LevelTierDto, UserLevel } from '../../types/gamification';
import { useFormatters } from '../../hooks/useFormatters';
import { levelRank, railFill } from '../../utils/gamification';
import { ProgressBar, type ProgressTone } from '../common/ProgressBar';
import { LevelMedal } from './LevelMedal';

interface LevelRailProps {
    level: LevelDto;
    tiers: LevelTierDto[];
}

const RAIL_TONE: Record<UserLevel, ProgressTone> = { BRONZE: 'brand', SILVER: 'silver', GOLD: 'gold' };

/** The three levels as stops on one rail, filled up to where the user is. */
export function LevelRail({ level, tiers }: LevelRailProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();

    return (
        <div className="flex items-start">
            {tiers.map((tier, index) => {
                const isReached = levelRank(tier.level) <= levelRank(level.current);
                const isCurrent = tier.level === level.current;
                const name = t(`gamification.levels.${tier.level}`);
                return (
                    <Fragment key={tier.level}>
                        {index > 0 && (
                            <div className="mt-[21px] min-w-0 flex-1">
                                <ProgressBar
                                    value={railFill(level, tiers[index - 1].level)}
                                    max={100}
                                    label={t('gamification.level.progressTo', { level: name })}
                                    tone={RAIL_TONE[tier.level]}
                                    size="sm"
                                />
                            </div>
                        )}
                        <div className="flex w-16 shrink-0 flex-col sm:w-20 items-center text-center" aria-current={isCurrent ? 'step' : undefined}>
                            <LevelMedal
                                level={tier.level}
                                isLocked={!isReached}
                                isAnimated={isCurrent}
                                className="h-12 w-12"
                            />
                            <span className={`mt-1.5 text-sm ${isReached ? 'font-semibold text-white' : 'text-slate-300'}`}>{name}</span>
                            <span className="text-xs tabular-nums text-slate-400">{t('gamification.level.threshold', { points: fmt.points(tier.minPoints) })}</span>
                            {tier.bonusRate > 0 && <span className="text-xs tabular-nums text-slate-400">+{fmt.percent(tier.bonusRate)}</span>}
                        </div>
                    </Fragment>
                );
            })}
        </div>
    );
}
