import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import type { OnboardingStepsDto } from '../../types/gamification';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ui } from '../../styles/classes';
import { ProgressBar } from '../common/ProgressBar';

interface OnboardingCardProps {
    userId: string;
    steps: OnboardingStepsDto;
}

interface Step {
    key: keyof OnboardingStepsDto;
    /** Where the step is done; without it the step is on this page or happens by itself. */
    to?: string;
}

const STEPS: Step[] = [
    { key: 'profileCompleted', to: '/profile' },
    { key: 'phoneAdded', to: '/profile' },
    { key: 'checkedIn' },
    { key: 'offerStarted', to: '/offers' },
    { key: 'rewardEarned' },
];

/** First steps of a new user; gone when all are done or the user hides it. */
export function OnboardingCard({ userId, steps }: OnboardingCardProps) {
    const { t } = useTranslation();
    const titleId = useId();
    const [isHidden, setIsHidden] = useLocalStorage(`onboarding-hidden:${userId}`, false);
    const done = STEPS.filter(step => steps[step.key]).length;
    if (isHidden || done === STEPS.length) return null;

    return (
        <section className={`${ui.card} mb-6`} aria-labelledby={titleId}>
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 id={titleId} className="text-xl font-semibold text-white">{t('gamification.onboarding.title')}</h2>
                    <p className="mt-1 max-w-2xl text-sm text-slate-400">{t('gamification.onboarding.how')}</p>
                </div>
                <button type="button" className={ui.smallButton} onClick={() => setIsHidden(true)}>{t('gamification.onboarding.hide')}</button>
            </div>
            <div className="my-4 flex items-center gap-3">
                <ProgressBar value={done} max={STEPS.length} label={t('gamification.onboarding.title')} size="sm" />
                <span className="shrink-0 text-sm tabular-nums text-slate-300">{t('gamification.onboarding.progress', { done, total: STEPS.length })}</span>
            </div>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                {STEPS.map(({ key, to }) => {
                    const isDone = steps[key];
                    const label = t(`gamification.onboarding.steps.${key}`);
                    return (
                        <li key={key} className="flex items-center gap-3 py-1.5 text-sm">
                            <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${isDone ? 'bg-green-500/20 text-green-300' : 'border border-white/20'}`}
                                aria-hidden="true"
                            >
                                {isDone && <Check size={14} strokeWidth={3} />}
                            </span>
                            {isDone && <span className="text-slate-400">{label}<span className="sr-only"> {t('gamification.onboarding.done')}</span></span>}
                            {!isDone && (to ? <Link to={to} className={ui.textLink}>{label}</Link> : <span className="text-white">{label}</span>)}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
