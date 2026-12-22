import { useTranslation } from 'react-i18next';
import type { UserProfileDto } from '../../types/user';
import { ui } from '../../styles/classes';
import { ProgressBar } from '../common/ProgressBar';

interface ReputationBannerProps {
    user: UserProfileDto;
}

/** Legacy tier that follows from the reputation. */
export function ReputationBanner({ user }: ReputationBannerProps) {
    const { t } = useTranslation();
    return (
        <section className={ui.hero}>
            <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                    <p className="text-sm text-indigo-100">{t('tasks.currentLevel')}</p>
                    <p className="text-2xl font-semibold">{user.accountLevel || t('tasks.member')}</p>
                </div>
                <p className="text-2xl font-semibold tabular-nums">{user.levelProgress}%</p>
            </div>
            <ProgressBar value={user.levelProgress || 0} max={100} label={t('tasks.currentLevel')} tone="streak" />
            <p className="mt-3 text-sm text-indigo-100">{t('tasks.levelHint')}</p>
        </section>
    );
}
