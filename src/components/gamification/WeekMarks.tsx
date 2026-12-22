import { useTranslation } from 'react-i18next';
import { Flame } from 'lucide-react';
import type { StreakDto } from '../../types/gamification';
import { lastWeek, WEEK_DAYS } from '../../utils/gamification';

interface WeekMarksProps {
    streak: StreakDto;
}

/** The last seven days as marks, today on the right. */
export function WeekMarks({ streak }: WeekMarksProps) {
    const { t } = useTranslation();
    const week = lastWeek(streak);

    return (
        <div>
            <p className="sr-only">{t('gamification.streak.week', { count: week.filter(Boolean).length, total: WEEK_DAYS })}</p>
            <div className="flex justify-between gap-1" aria-hidden="true">
                {week.map((isChecked, index) => {
                    const isToday = index === WEEK_DAYS - 1;
                    const tone = isChecked
                        ? 'bg-linear-to-b from-amber-400 to-orange-500 text-orange-950'
                        : `bg-white/5 text-slate-600 ${isToday ? 'outline-2 outline-offset-2 outline-amber-400/60' : ''}`;
                    return (
                        <span
                            // The key changes when the day gets checked, which replays the stamp animation.
                            key={`${index}-${isChecked}`}
                            className={`flex h-9 w-9 items-center justify-center rounded-full ${tone} ${isChecked && isToday ? 'motion-safe:animate-stamp' : ''}`}
                        >
                            <Flame size={18} strokeWidth={2.25} />
                        </span>
                    );
                })}
            </div>
            <p className="mt-2 text-right text-xs text-slate-400" aria-hidden="true">{t('gamification.streak.today')}</p>
        </div>
    );
}
