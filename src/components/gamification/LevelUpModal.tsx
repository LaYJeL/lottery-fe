import { useTranslation } from 'react-i18next';
import type { GamificationSummaryDto } from '../../types/gamification';
import { useFormatters } from '../../hooks/useFormatters';
import { useLevelUp } from '../../hooks/useLevelUp';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { LevelMedal } from './LevelMedal';

interface LevelUpModalProps {
    userId: string;
    summary: GamificationSummaryDto;
}

/** Celebrates a newly reached level once; renders nothing otherwise. */
export function LevelUpModal({ userId, summary }: LevelUpModalProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const { reached, dismiss } = useLevelUp(userId, summary.level.current);
    if (!reached) return null;

    return (
        <Modal isOpen onClose={dismiss} title={t('gamification.levelUp.title', { level: t(`gamification.levels.${reached}`) })} size="sm">
            <div className="flex flex-col items-center gap-6 text-center">
                <div className="relative flex h-40 w-40 items-center justify-center">
                    <span className="absolute inset-4 rounded-full border-2 border-gold/60 opacity-0 motion-safe:animate-ring" aria-hidden="true" />
                    <span className="absolute inset-4 rounded-full border-2 border-gold/40 opacity-0 motion-safe:animate-ring-late" aria-hidden="true" />
                    <LevelMedal level={reached} className="relative h-28 w-28 motion-safe:animate-medal-in" />
                </div>
                <p className="text-slate-300">
                    {summary.totalBonusRate > 0
                        ? t('gamification.levelUp.bonus', { percent: fmt.percent(summary.totalBonusRate) })
                        : t('gamification.levelUp.text', { points: fmt.points(summary.level.earnedPoints) })}
                </p>
                <Button fullWidth onClick={dismiss}>{t('gamification.levelUp.cta')}</Button>
            </div>
        </Modal>
    );
}
