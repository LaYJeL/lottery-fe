import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { PointsBalanceDto } from '../../types/points';
import { useFormatters } from '../../hooks/useFormatters';
import { CountUp } from '../common/CountUp';
import { ui } from '../../styles/classes';

interface PointsHeroProps {
    balance: PointsBalanceDto | null;
    /** `null` while the profile is loading or when it failed. */
    reputation: number | null;
    /** Shown instead of a missing amount: loading or unavailable. */
    balanceFallback: string;
    reputationFallback: string;
    /** The way to the next reward. */
    children: ReactNode;
}

/** The balance and the reward it is saved for: the first thing the user looks for. */
export function PointsHero({ balance, reputation, balanceFallback, reputationFallback, children }: PointsHeroProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();

    return (
        <div className={`${ui.hero} grid h-full grid-cols-1 gap-8 sm:grid-cols-[1fr_minmax(0,18rem)]`}>
            <div className="flex flex-col">
                <p className="text-indigo-100">{t('dashboard.stats.available')}</p>
                <p className="mt-2 font-display text-5xl font-semibold leading-none tracking-tight tabular-nums text-white lg:text-6xl">
                    {balance ? <CountUp value={balance.available} format={fmt.points} /> : balanceFallback}
                </p>
                <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 sm:mt-auto">
                    <div>
                        <dt className="text-sm text-indigo-100">{t('dashboard.stats.pending')}</dt>
                        <dd className="mt-0.5 text-xl font-semibold tabular-nums">
                            {balance ? <CountUp value={balance.pending} format={fmt.points} /> : balanceFallback}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-sm text-indigo-100">{t('tasks.reputation')}</dt>
                        <dd className="mt-0.5 text-xl font-semibold tabular-nums">
                            {reputation !== null ? <CountUp value={reputation} format={fmt.points} /> : reputationFallback}
                        </dd>
                    </div>
                </dl>
            </div>
            {children}
        </div>
    );
}
