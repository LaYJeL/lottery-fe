import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Gift } from 'lucide-react';
import { pointsService } from '../api/pointsService';
import { redemptionService } from '../api/redemptionService';
import { useApiQuery } from '../hooks/useApiQuery';
import { PageHeader } from '../components/common/PageHeader';
import { SkeletonRows } from '../components/common/Skeletons';
import { ErrorState } from '../components/common/StateMessages';
import { PointsBalanceCard } from '../components/points/PointsBalanceCard';
import { PointsTabs } from '../components/points/PointsTabs';
import { RedemptionProgress } from '../components/points/RedemptionProgress';
import { getApiErrorMessage } from '../utils/apiErrorMessage';
import { ui } from '../styles/classes';

export default function PointsPage() {
    const { t } = useTranslation();
    const balance = useApiQuery(pointsService.getBalance, 'points-balance');
    // Options only feed the progress card; if they fail the card falls back to the minimum redemption.
    const options = useApiQuery(redemptionService.getOptions, 'redemption-options');

    return (
        <div className={ui.page}>
            <PageHeader
                title={t('points.title')}
                subtitle={t('points.subtitle')}
                action={(
                    <Link to="/redeem" className={ui.primaryLink}>
                        <Gift size={18} aria-hidden="true" />
                        {t('points.redeemCta')}
                    </Link>
                )}
            />
            <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
                {balance.error ? (
                    <div className="lg:col-span-3">
                        <ErrorState message={getApiErrorMessage(balance.error, t)} onRetry={balance.reload} />
                    </div>
                ) : balance.data ? (
                    <>
                        <div className={`lg:col-span-2 ${ui.appear}`}>
                            <PointsBalanceCard balance={balance.data} />
                        </div>
                        <div className={ui.appear}>
                            {options.isLoading ? <SkeletonRows count={1} /> : (
                                <RedemptionProgress
                                    available={balance.data.available}
                                    options={options.data ?? []}
                                    minRedemptionPoints={balance.data.minRedemptionPoints}
                                />
                            )}
                        </div>
                    </>
                ) : (
                    <div className="lg:col-span-3"><SkeletonRows count={2} /></div>
                )}
            </div>
            <PointsTabs />
        </div>
    );
}
