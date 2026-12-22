import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { StreakDto, StreakMilestoneDto } from '../../types/gamification';
import { useFormatters } from '../../hooks/useFormatters';
import { nextMilestone } from '../../utils/gamification';
import { ui } from '../../styles/classes';
import { FormAlert } from '../common/FormAlert';
import { ProgressBar } from '../common/ProgressBar';
import { Tick } from '../common/Tick';
import { Button } from '../ui/Button';
import { WeekMarks } from './WeekMarks';

interface StreakCardProps {
    streak: StreakDto;
    milestones: StreakMilestoneDto[];
    /** The check-in was made just now, not on an earlier visit. */
    isJustChecked: boolean;
    onCheckIn: () => void;
    isCheckingIn: boolean;
    error: string | null;
}

/** Daily check-in with the last seven days and the way to the next streak bonus. */
export function StreakCard({ streak, milestones, isJustChecked, onCheckIn, isCheckingIn, error }: StreakCardProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const titleId = useId();
    const milestone = nextMilestone(streak, milestones);
    const dayEnd = fmt.dateTime(streak.dayEndsAt);

    const deadline = () => {
        if (streak.checkedInToday) return t('gamification.streak.nextAt', { date: dayEnd });
        return streak.current > 0 ? t('gamification.streak.keepUntil', { date: dayEnd }) : t('gamification.streak.intro');
    };

    return (
        <section className={`${ui.card} flex h-full flex-col gap-4`} aria-labelledby={titleId}>
            <div className="flex items-baseline justify-between gap-3">
                <h2 id={titleId} className="text-xl font-semibold text-white" aria-live="polite">
                    {streak.current > 0 ? t('gamification.streak.days', { days: streak.current }) : t('gamification.streak.none')}
                </h2>
                {streak.longest > streak.current && (
                    <p className="shrink-0 text-sm tabular-nums text-slate-400">{t('gamification.streak.best', { days: streak.longest })}</p>
                )}
            </div>
            <WeekMarks streak={streak} isJustChecked={isJustChecked} />
            {milestone && (
                <div>
                    {/* The key starts the bar from zero for a new milestone, so a reached goal doesn't look like a loss. */}
                    <ProgressBar
                        key={milestone.days}
                        value={streak.current}
                        max={milestone.days}
                        label={t('gamification.streak.progress')}
                        tone="streak"
                        size="sm"
                    />
                    <p className="mt-2 text-sm text-slate-300">
                        {t('gamification.streak.toMilestone', { days: milestone.days, percent: fmt.percent(milestone.bonusRate) })}
                    </p>
                </div>
            )}
            <FormAlert message={error} />
            <div className="mt-auto flex flex-col gap-2">
                {streak.checkedInToday ? (
                    <p className="flex items-center justify-center gap-2 py-2.5 font-semibold text-green-300" role="status">
                        <Tick isAnimated={isJustChecked} />
                        {t('gamification.streak.done')}
                    </p>
                ) : (
                    <Button fullWidth isLoading={isCheckingIn} onClick={onCheckIn}>{t('gamification.streak.checkIn')}</Button>
                )}
                <p className="text-center text-xs text-slate-400">{deadline()}</p>
            </div>
        </section>
    );
}
