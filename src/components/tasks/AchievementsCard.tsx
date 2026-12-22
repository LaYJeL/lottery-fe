import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Award } from 'lucide-react';
import type { UserTaskDto } from '../../types/task';
import { ui } from '../../styles/classes';
import { HexTile } from '../brand/HexTile';

interface AchievementsCardProps {
    achievements: UserTaskDto[];
}

/** Achievements as honeycomb cells: gold when unlocked, dim before that. */
export function AchievementsCard({ achievements }: AchievementsCardProps) {
    const { t } = useTranslation();
    const titleId = useId();
    if (achievements.length === 0) return null;
    const unlocked = achievements.filter(achievement => achievement.status === 'CLAIMED').length;

    return (
        <section className={ui.card} aria-labelledby={titleId}>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 id={titleId} className={ui.sectionTitle}>{t('tasks.achievements')}</h2>
                <p className="text-sm tabular-nums text-slate-400">{t('tasks.achievementsUnlocked', { unlocked, total: achievements.length })}</p>
            </div>
            <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-6">
                {achievements.map(achievement => {
                    const isUnlocked = achievement.status === 'CLAIMED';
                    return (
                        <li key={achievement.taskId} className="flex flex-col items-center gap-2 text-center">
                            <HexTile tone={isUnlocked ? 'streak' : 'neutral'} className="h-16 w-16">
                                {achievement.icon ? <span className="text-2xl">{achievement.icon}</span> : <Award size={26} />}
                            </HexTile>
                            <span className={`text-sm ${isUnlocked ? 'text-white' : 'text-slate-400'}`}>{achievement.title}</span>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
