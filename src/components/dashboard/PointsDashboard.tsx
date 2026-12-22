import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Clock, Sparkles, Star } from 'lucide-react';
import { userService } from '../../api/userService';
import { pointsService } from '../../api/pointsService';
import { redemptionService } from '../../api/redemptionService';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useFormatters } from '../../hooks/useFormatters';
import { StatsCard } from './StatsCard';
import { QuickActions } from './QuickActions';
import { GamificationPanel } from '../gamification/GamificationPanel';
import { LedgerHistory } from '../points/LedgerHistory';
import { RedemptionProgress } from '../points/RedemptionProgress';
import { SkeletonRows } from '../common/Skeletons';
import { EmptyState, ErrorState } from '../common/StateMessages';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';
import { ui } from '../../styles/classes';

const RECENT_ENTRIES = 5;
const PLACEHOLDER = '…';
const NO_VALUE = '—';

/** Dashboard without legacy money: level and streak, points stats, progress, recent ledger activity (spec 11.6). */
export function PointsDashboard() {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const profile = useApiQuery(userService.getProfile, 'profile');
    const balance = useApiQuery(pointsService.getBalance, 'points-balance');
    const ledger = useApiQuery(() => pointsService.getLedger(0, RECENT_ENTRIES), 'ledger-recent');
    const options = useApiQuery(redemptionService.getOptions, 'redemption-options');

    const user = profile.data;
    const name = (user?.onboardingStatus?.firstNamePresent ? user.firstName : user?.displayName) || t('dashboard.defaultName');

    const reputationValue = user ? fmt.points(user.reputation) : profile.error != null ? NO_VALUE : PLACEHOLDER;

    const renderLedger = () => {
        if (ledger.error) return <ErrorState message={getApiErrorMessage(ledger.error, t)} onRetry={ledger.reload} />;
        if (!ledger.data) return <SkeletonRows count={3} />;
        if (ledger.data.content.length === 0) return <EmptyState message={t('points.empty')} />;
        return <LedgerHistory entries={ledger.data.content} />;
    };

    return (
        <div className={ui.page}>
            <header className="mb-6">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('dashboard.welcome', { name })}</h1>
                <p className="mt-1 text-slate-400">{t('dashboard.subtitle')}</p>
            </header>

            {balance.error != null && (
                <div className="mb-6"><ErrorState message={getApiErrorMessage(balance.error, t)} onRetry={balance.reload} /></div>
            )}
            {profile.error != null && (
                <div className="mb-6"><ErrorState message={getApiErrorMessage(profile.error, t)} onRetry={profile.reload} /></div>
            )}

            <GamificationPanel userId={user?.id ?? null} />

            <div className={`mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3 ${ui.appear}`}>
                <StatsCard label={t('dashboard.stats.available')} value={balance.data ? fmt.points(balance.data.available) : PLACEHOLDER} icon={Sparkles} color="#22c55e" />
                <StatsCard label={t('dashboard.stats.pending')} value={balance.data ? fmt.points(balance.data.pending) : PLACEHOLDER} icon={Clock} color="#eab308" />
                <StatsCard label={t('tasks.reputation')} value={reputationValue} icon={Star} color="#a855f7" />
            </div>

            <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className={ui.appear}>
                    {balance.data && !options.isLoading ? (
                        <RedemptionProgress available={balance.data.available} options={options.data ?? []} minRedemptionPoints={balance.data.minRedemptionPoints} />
                    ) : (
                        <div className={ui.card}><SkeletonRows count={1} /></div>
                    )}
                </div>
                <section className={`${ui.card} lg:col-span-2 ${ui.appear}`} aria-labelledby="recent-points-title">
                    <div className="mb-2 flex items-center justify-between gap-4">
                        <h2 id="recent-points-title" className={ui.sectionTitle}>{t('points.recentActivity')}</h2>
                        <Link to="/points" className={`text-sm ${ui.textLink}`}>{t('common.viewAll')}</Link>
                    </div>
                    {renderLedger()}
                </section>
            </div>

            <QuickActions />
        </div>
    );
}
