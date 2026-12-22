import { useTranslation } from 'react-i18next';
import type { GamificationSummaryDto, UserLevel } from '../../types/gamification';
import { useFormatters } from '../../hooks/useFormatters';
import { useLevelUp } from '../../hooks/useLevelUp';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Burst } from '../common/Burst';
import { LevelMedal } from './LevelMedal';

interface LevelUpModalProps {
    userId: string;
    summary: GamificationSummaryDto;
}

const SPARKS: Record<UserLevel, string> = {
    BRONZE: 'text-bronze-light [--reach:86px]',
    SILVER: 'text-silver-light [--reach:86px]',
    GOLD: 'text-gold-light [--reach:86px]',
};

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
                    <LevelMedal level={reached} className="relative h-28 w-28" isAnimated />
                    <Burst className={SPARKS[reached]} />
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
