import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminRedemptionService } from '../../api/adminRedemptionService';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ApproveRedemptionModal } from '../../components/admin/ApproveRedemptionModal';
import { PhoneOverrideModal } from '../../components/admin/PhoneOverrideModal';
import { RedemptionReviewTable } from '../../components/admin/RedemptionReviewTable';
import { RejectRedemptionModal } from '../../components/admin/RejectRedemptionModal';
import { SelectField } from '../../components/admin/form/FormFields';
import { Pagination } from '../../components/common/Pagination';
import { SkeletonRows } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/StateMessages';
import { ToastContainer } from '../../components/ui/Toast';
import { useApiQuery } from '../../hooks/useApiQuery';
import { usePageClamp } from '../../hooks/usePageClamp';
import { useRefocusAfterRefresh } from '../../hooks/useRefocusAfterRefresh';
import { useToast } from '../../hooks/useToast';
import type { AdminRedemptionDto } from '../../types/admin';
import type { RedemptionStatus } from '../../types/redemption';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';

const PAGE_SIZE = 20;
const ALL = 'ALL';
const STATUSES: RedemptionStatus[] = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];
type StatusFilter = RedemptionStatus | typeof ALL;

const toStatusFilter = (value: string): StatusFilter => STATUSES.find(status => status === value) ?? ALL;

export default function AdminRedemptionsPage() {
    const { t } = useTranslation();
    const { toasts, removeToast, success: toastSuccess, error: toastError } = useToast();
    // Default: the PENDING queue, oldest first (backend default sort `createdAt,asc`).
    const [status, setStatus] = useState<StatusFilter>('PENDING');
    const [page, setPage] = useState(0);
    const [approveTarget, setApproveTarget] = useState<AdminRedemptionDto | null>(null);
    const [rejectTarget, setRejectTarget] = useState<AdminRedemptionDto | null>(null);
    const [phoneTarget, setPhoneTarget] = useState<AdminRedemptionDto | null>(null);
    const [revealedCodes, setRevealedCodes] = useState<Record<string, string>>({});
    const [revealingId, setRevealingId] = useState<string | null>(null);

    const list = useApiQuery(
        () => adminRedemptionService.list({ status: status === ALL ? undefined : status, page, size: PAGE_SIZE }),
        `admin-redemptions:${status}:${page}`,
    );
    const { reload } = list;
    // Approving/rejecting removes rows from the PENDING queue: step back if the page fell past the end.
    const isClamping = usePageClamp(list.data, list.isLoading, page, setPage);
    const markRefocus = useRefocusAfterRefresh(list.data);

    const statusOptions = useMemo(() => [
        ...STATUSES.map(value => ({ value, label: t(`admin.redemptions.statuses.${value}`) })),
        { value: ALL, label: t('admin.filterAll') },
    ], [t]);

    const handleStatusChange = useCallback((_name: string, value: string) => {
        setStatus(toStatusFilter(value));
        setPage(0);
    }, []);

    const afterDecision = useCallback((message: string) => {
        setApproveTarget(null);
        setRejectTarget(null);
        setPhoneTarget(null);
        toastSuccess(message);
        markRefocus();
        reload();
    }, [markRefocus, reload, toastSuccess]);

    const handleApproved = useCallback(() => afterDecision(t('admin.redemptions.approved')), [afterDecision, t]);
    const handleRejected = useCallback(() => afterDecision(t('admin.redemptions.rejected')), [afterDecision, t]);
    const handlePhoneVerified = useCallback(() => afterDecision(t('admin.redemptions.phoneVerified')), [afterDecision, t]);
    const closeModals = useCallback(() => {
        setApproveTarget(null);
        setRejectTarget(null);
        setPhoneTarget(null);
    }, []);
    const handleCopyError = useCallback(() => toastError(t('errors.unexpected')), [t, toastError]);

    // "Show code" loads the full voucher code (an audited read, spec 8.3); the list only carries the masked one.
    const handleShowCode = useCallback(async (redemption: AdminRedemptionDto) => {
        setRevealingId(redemption.id);
        try {
            const full = await adminRedemptionService.get(redemption.id);
            const code = full.voucherCode;
            if (code) setRevealedCodes(prev => ({ ...prev, [redemption.id]: code }));
        } catch (err) {
            toastError(getApiErrorMessage(err, t));
        } finally {
            setRevealingId(null);
        }
    }, [t, toastError]);

    const renderList = () => {
        if (list.error) return <ErrorState message={getApiErrorMessage(list.error, t)} onRetry={reload} />;
        if (!list.data) return <SkeletonRows />;
        if (list.data.content.length === 0) {
            return list.isLoading || isClamping ? <SkeletonRows /> : <EmptyState message={t('admin.redemptions.empty')} />;
        }
        return (
            <>
                <RedemptionReviewTable
                    redemptions={list.data.content}
                    revealedCodes={revealedCodes}
                    revealingId={revealingId}
                    onApprove={setApproveTarget}
                    onReject={setRejectTarget}
                    onVerifyPhone={setPhoneTarget}
                    onShowCode={handleShowCode}
                    onCopyError={handleCopyError}
                    actionsDisabled={list.isLoading}
                />
                <Pagination page={list.data.page} onPageChange={setPage} disabled={list.isLoading} />
            </>
        );
    };

    return (
        <AdminLayout title={t('admin.tabs.redemptions')}>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
            <div className="mb-4 max-w-xs">
                <SelectField name="status" label={t('admin.redemptions.filterStatus')} value={status} options={statusOptions} onValueChange={handleStatusChange} />
            </div>
            {renderList()}
            <ApproveRedemptionModal redemption={approveTarget} onClose={closeModals} onApproved={handleApproved} />
            <RejectRedemptionModal redemption={rejectTarget} onClose={closeModals} onRejected={handleRejected} />
            <PhoneOverrideModal target={phoneTarget} onClose={closeModals} onVerified={handlePhoneVerified} />
        </AdminLayout>
    );
}
