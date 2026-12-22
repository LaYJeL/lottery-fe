import { useTranslation } from 'react-i18next';
import type { UserProfileDto } from '../../types/user';
import { ui } from '../../styles/classes';
import { ProgressBar } from '../common/ProgressBar';

interface LegacyProfileStatsProps {
    user: UserProfileDto;
}

const LEVEL_STEP = 100;

/** Lottery statistics and the reputation tier; only behind the legacy flag. */
export function LegacyProfileStats({ user }: LegacyProfileStatsProps) {
    const { t } = useTranslation();
    const progress = user.levelProgress % LEVEL_STEP;
    const stats = [
        { label: t('profile.legacy.tickets'), value: user.ticketsPurchased },
        { label: t('profile.legacy.entries'), value: user.competitionEntries },
        { label: t('profile.legacy.winnings'), value: `$${user.totalWinnings?.toFixed(2) || '0.00'}` },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <section className={ui.card}>
                <h2 className={ui.sectionTitle}>{t('profile.legacy.activity')}</h2>
                <dl className="mt-4 flex flex-col gap-3">
                    {stats.map(({ label, value }) => (
                        <div key={label} className="flex justify-between gap-4">
                            <dt className="text-slate-400">{label}</dt>
                            <dd className="font-semibold tabular-nums">{value}</dd>
                        </div>
                    ))}
                </dl>
            </section>
            <section className={ui.card}>
                <h2 className={ui.sectionTitle}>{t('profile.legacy.level')}</h2>
                <p className="mb-4 mt-2 text-2xl font-semibold">{user.accountLevel || t('tasks.member')}</p>
                <ProgressBar value={progress} max={LEVEL_STEP} label={t('profile.legacy.level')} />
                <p className="mt-2 text-sm text-slate-400">{t('profile.legacy.toNext', { points: LEVEL_STEP - progress })}</p>
            </section>
        </div>
    );
}
