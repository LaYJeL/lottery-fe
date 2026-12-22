import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { userService } from '../../api/userService';
import { pointsService } from '../../api/pointsService';
import { redemptionService } from '../../api/redemptionService';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useGamification } from '../../hooks/useGamification';
import { PointsHero } from './PointsHero';
import { QuickActions } from './QuickActions';
import { LevelCard } from '../gamification/LevelCard';
import { LevelUpModal } from '../gamification/LevelUpModal';
import { OnboardingCard } from '../gamification/OnboardingCard';
import { StreakCard } from '../gamification/StreakCard';
import { LedgerHistory } from '../points/LedgerHistory';
import { RedemptionProgress } from '../points/RedemptionProgress';
import { PageHeader } from '../common/PageHeader';
import { SkeletonBlock, SkeletonRows } from '../common/Skeletons';
import { EmptyState, ErrorState } from '../common/StateMessages';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';
import { ui } from '../../styles/classes';

const RECENT_ENTRIES = 5;
const PLACEHOLDER = '…';
const NO_VALUE = '—';

/** Dashboard without legacy money: balance and next reward, streak, level, recent ledger activity (spec 11.6). */
export function PointsDashboard() {
    const { t } = useTranslation();
    const profile = useApiQuery(userService.getProfile, 'profile');
    const balance = useApiQuery(pointsService.getBalance, 'points-balance');
    const ledger = useApiQuery(() => pointsService.getLedger(0, RECENT_ENTRIES), 'ledger-recent');
    const options = useApiQuery(redemptionService.getOptions, 'redemption-options');
    const { summary, error: summaryError, reload, checkIn, isCheckingIn, isJustChecked, checkInError } = useGamification();

    const user = profile.data;
    const name = (user?.onboardingStatus?.firstNamePresent ? user.firstName : user?.displayName) || t('dashboard.defaultName');

    const renderError = (error: unknown, onRetry: () => void) => error != null && (
        <div className="mb-6"><ErrorState message={getApiErrorMessage(error, t)} onRetry={onRetry} /></div>
    );

    const renderLedger = () => {
        if (ledger.error) return <ErrorState message={getApiErrorMessage(ledger.error, t)} onRetry={ledger.reload} />;
        if (!ledger.data) return <SkeletonRows count={3} />;
        if (ledger.data.content.length === 0) return <EmptyState message={t('points.empty')} />;
        return <LedgerHistory entries={ledger.data.content} />;
    };

    return (
        <div className={ui.page}>
            <PageHeader title={t('dashboard.welcome', { name })} subtitle={t('dashboard.subtitle')} />

            {renderError(balance.error, balance.reload)}
            {renderError(profile.error, profile.reload)}
            {renderError(summaryError, reload)}

            {user && summary && <LevelUpModal userId={user.id} summary={summary} />}
            {user && summary && <OnboardingCard userId={user.id} steps={summary.onboarding} />}

            <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <PointsHero
                        balance={balance.data}
                        reputation={user?.reputation ?? null}
                        balanceFallback={balance.error != null ? NO_VALUE : PLACEHOLDER}
                        reputationFallback={profile.error != null ? NO_VALUE : PLACEHOLDER}
                    >
                        {balance.data && !options.isLoading ? (
                            <RedemptionProgress available={balance.data.available} options={options.data ?? []} minRedemptionPoints={balance.data.minRedemptionPoints} />
                        ) : balance.error == null && <SkeletonBlock className="min-h-64" />}
                    </PointsHero>
                </div>
                {summary ? (
                    <StreakCard
                        streak={summary.streak}
                        milestones={summary.streakMilestones}
                        isJustChecked={isJustChecked}
                        onCheckIn={checkIn}
                        isCheckingIn={isCheckingIn}
                        error={checkInError}
                    />
                ) : summaryError == null && <SkeletonBlock className="min-h-64 rounded-2xl" />}
            </div>
            {summary && <div className="mb-4"><LevelCard summary={summary} /></div>}

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
                <section className={`${ui.card} lg:col-span-2`} aria-labelledby="recent-points-title">
                    <div className="mb-2 flex items-center justify-between gap-4">
                        <h2 id="recent-points-title" className={ui.sectionTitle}>{t('points.recentActivity')}</h2>
                        <Link to="/points" className={`text-sm ${ui.textLink}`}>{t('common.viewAll')}</Link>
                    </div>
                    {renderLedger()}
                </section>
                <QuickActions />
            </div>
        </div>
    );
}
