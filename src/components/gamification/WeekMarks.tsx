import { useTranslation } from 'react-i18next';
import { Flame } from 'lucide-react';
import type { StreakDto } from '../../types/gamification';
import { lastWeek, WEEK_DAYS } from '../../utils/gamification';
import { HexTile } from '../brand/HexTile';
import { Burst } from '../common/Burst';

interface WeekMarksProps {
    streak: StreakDto;
    /** The user has just checked in: today's mark is stamped with sparks. */
    isJustChecked: boolean;
}

/** The last seven days as honeycomb cells, today on the right. */
export function WeekMarks({ streak, isJustChecked }: WeekMarksProps) {
    const { t } = useTranslation();
    const week = lastWeek(streak);

    return (
        <div>
            <p className="sr-only">{t('gamification.streak.week', { count: week.filter(Boolean).length, total: WEEK_DAYS })}</p>
            <div className="flex justify-between gap-0.5" aria-hidden="true">
                {week.map((isChecked, index) => {
                    const isToday = index === WEEK_DAYS - 1;
                    const isStamped = isToday && isChecked && isJustChecked;
                    const emptyTone = isToday ? 'today' : 'neutral';
                    return (
                        <span key={index} className="relative">
                            <HexTile
                                // The key changes when the day gets checked, which plays the stamp animation.
                                key={String(isStamped)}
                                tone={isChecked ? 'streak' : emptyTone}
                                className={`h-10 w-10 ${isStamped ? 'motion-safe:animate-stamp' : ''}`}
                            >
                                <Flame size={18} strokeWidth={2.25} className={isChecked || isToday ? '' : 'opacity-40'} />
                            </HexTile>
                            {isStamped && <Burst className="text-amber-300 [--reach:44px]" />}
                        </span>
                    );
                })}
            </div>
            <p className="mt-1.5 text-right text-xs text-slate-400" aria-hidden="true">{t('gamification.streak.today')}</p>
        </div>
    );
}
