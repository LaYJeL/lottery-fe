import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';
import { pointsService } from '../api/pointsService';
import { redemptionService } from '../api/redemptionService';
import { useApiQuery } from '../hooks/useApiQuery';
import { useFormatters } from '../hooks/useFormatters';
import { useToast } from '../hooks/useToast';
import type { RedemptionDto, RedemptionOptionDto } from '../types/redemption';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { SkeletonGrid, SkeletonRows } from '../components/common/Skeletons';
import { EmptyState, ErrorState } from '../components/common/StateMessages';
import { CancelRedemptionModal } from '../components/redemption/CancelRedemptionModal';
import { MyRedemptionsList } from '../components/redemption/MyRedemptionsList';
import { RedeemConfirmModal } from '../components/redemption/RedeemConfirmModal';
import { RedemptionBlockedNotice } from '../components/redemption/RedemptionBlockedNotice';
import { RedemptionOptionsGrid } from '../components/redemption/RedemptionOptionsGrid';
import { ToastContainer } from '../components/ui/Toast';
import { getApiErrorMessage } from '../utils/apiErrorMessage';
import { ui } from '../styles/classes';

const PAGE_SIZE = 20;

export default function RedeemPage() {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const toast = useToast();
    const [page, setPage] = useState(0);
    const [selectedOption, setSelectedOption] = useState<RedemptionOptionDto | null>(null);
    const [redemptionToCancel, setRedemptionToCancel] = useState<RedemptionDto | null>(null);

    const balance = useApiQuery(pointsService.getBalance, 'points-balance');
    const options = useApiQuery(redemptionService.getOptions, 'redemption-options');
    const eligibility = useApiQuery(redemptionService.getEligibility, 'redemption-eligibility');
    const mine = useApiQuery(() => redemptionService.getMyRedemptions(page, PAGE_SIZE), `my-redemptions:${page}`);

    const { reload: reloadBalance } = balance;
    const { reload: reloadEligibility } = eligibility;
    const { reload: reloadMine } = mine;
    const { success: toastSuccess, error: toastError } = toast;

    const refreshAfterChange = useCallback(() => {
        reloadBalance();
        reloadEligibility();
        reloadMine();
    }, [reloadBalance, reloadEligibility, reloadMine]);

    const handleRedeemSuccess = useCallback(() => {
        setSelectedOption(null);
        toastSuccess(t('redemption.success'));
        refreshAfterChange();
    }, [refreshAfterChange, t, toastSuccess]);

    const handleCancelled = useCallback(() => {
        setRedemptionToCancel(null);
        toastSuccess(t('redemption.cancelled'));
        refreshAfterChange();
    }, [refreshAfterChange, t, toastSuccess]);

    const handleCopyError = useCallback(() => toastError(t('errors.unexpected')), [t, toastError]);
    const closeConfirm = useCallback(() => setSelectedOption(null), []);
    const closeCancel = useCallback(() => setRedemptionToCancel(null), []);

    const available = balance.data?.available ?? 0;

    const renderOptions = () => {
        const failed = options.error ?? balance.error;
        if (failed) {
            return <ErrorState message={getApiErrorMessage(failed, t)} onRetry={() => { options.reload(); balance.reload(); }} />;
        }
        if (!options.data || !balance.data) return <SkeletonGrid count={3} />;
        if (options.data.length === 0) return <EmptyState message={t('redemption.noOptions')} />;
        return <RedemptionOptionsGrid options={options.data} available={available} eligibility={eligibility.data} onRedeem={setSelectedOption} />;
    };

    const renderMine = () => {
        if (mine.error) return <ErrorState message={getApiErrorMessage(mine.error, t)} onRetry={mine.reload} />;
        if (!mine.data) return <SkeletonRows count={3} />;
        if (mine.data.content.length === 0) return <EmptyState message={t('redemption.myEmpty')} />;
        return (
            <>
                <MyRedemptionsList redemptions={mine.data.content} onCancel={setRedemptionToCancel} onCopyError={handleCopyError} />
                <Pagination page={mine.data.page} onPageChange={setPage} disabled={mine.isLoading} />
            </>
        );
    };

    return (
        <div className={ui.page}>
            <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
            <PageHeader
                title={t('redemption.title')}
                subtitle={t('redemption.subtitle')}
                action={balance.data && (
                    <p className="inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-4 py-2 font-semibold text-green-200">
                        <Sparkles size={16} aria-hidden="true" />
                        {t('redemption.availableBalance', { points: fmt.points(balance.data.available) })}
                    </p>
                )}
            />

            {eligibility.error != null && (
                <div className="mb-6"><ErrorState message={getApiErrorMessage(eligibility.error, t)} onRetry={eligibility.reload} /></div>
            )}
            {eligibility.data && !eligibility.data.eligible && <RedemptionBlockedNotice eligibility={eligibility.data} />}

            <section className="mb-8" aria-labelledby="redeem-options-title">
                <h2 id="redeem-options-title" className={`${ui.sectionTitle} mb-4`}>{t('redemption.optionsTitle')}</h2>
                {renderOptions()}
                <p className="mt-4 text-xs text-slate-400">{t('points.noCashValue')}</p>
            </section>

            <section className={ui.card} aria-labelledby="my-redemptions-title">
                <h2 id="my-redemptions-title" className={`${ui.sectionTitle} mb-2`}>{t('redemption.myTitle')}</h2>
                {renderMine()}
            </section>

            <RedeemConfirmModal option={selectedOption} available={available} onClose={closeConfirm} onSuccess={handleRedeemSuccess} />
            <CancelRedemptionModal redemption={redemptionToCancel} onClose={closeCancel} onCancelled={handleCancelled} />
        </div>
    );
}
