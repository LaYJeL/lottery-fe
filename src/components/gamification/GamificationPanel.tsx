import { useTranslation } from 'react-i18next';
import { useGamification } from '../../hooks/useGamification';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';
import { ui } from '../../styles/classes';
import { SkeletonRows } from '../common/Skeletons';
import { ErrorState } from '../common/StateMessages';
import { LevelCard } from './LevelCard';
import { LevelUpModal } from './LevelUpModal';
import { OnboardingCard } from './OnboardingCard';
import { StreakCard } from './StreakCard';

interface GamificationPanelProps {
    /** Known once the profile is loaded; what was hidden or celebrated is remembered per user. */
    userId: string | null;
}

/** Dashboard section with the first steps, the level and the daily streak. */
export function GamificationPanel({ userId }: GamificationPanelProps) {
    const { t } = useTranslation();
    const { summary, error, reload, checkIn, isCheckingIn, checkInError } = useGamification();

    if (error) {
        return <div className="mb-6"><ErrorState message={getApiErrorMessage(error, t)} onRetry={reload} /></div>;
    }
    if (!summary) return <div className={`${ui.card} mb-6`}><SkeletonRows count={2} /></div>;

    return (
        <>
            {userId && <LevelUpModal userId={userId} summary={summary} />}
            {userId && <OnboardingCard userId={userId} steps={summary.onboarding} />}
            <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2"><LevelCard summary={summary} /></div>
                <StreakCard
                    streak={summary.streak}
                    milestones={summary.streakMilestones}
                    onCheckIn={checkIn}
                    isCheckingIn={isCheckingIn}
                    error={checkInError}
                />
            </div>
        </>
    );
}
