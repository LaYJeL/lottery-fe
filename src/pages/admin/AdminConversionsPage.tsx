import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminConversionService } from '../../api/adminConversionService';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConversionReviewTable } from '../../components/admin/ConversionReviewTable';
import { ReviewConversionModal, type ConversionReviewTarget } from '../../components/admin/ReviewConversionModal';
import { SelectField } from '../../components/admin/form/FormFields';
import { Pagination } from '../../components/common/Pagination';
import { SkeletonRows } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/StateMessages';
import { ToastContainer } from '../../components/ui/Toast';
import { useApiQuery } from '../../hooks/useApiQuery';
import { usePageClamp } from '../../hooks/usePageClamp';
import { useRefocusAfterRefresh } from '../../hooks/useRefocusAfterRefresh';
import { useToast } from '../../hooks/useToast';
import type { AdminConversionDto, ConversionReviewAction } from '../../types/admin';
import type { ConversionStatus } from '../../types/points';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';

const PAGE_SIZE = 20;
const NEEDS_REVIEW = 'NEEDS_REVIEW';
const ALL = 'ALL';
const STATUSES: ConversionStatus[] = ['UNDER_REVIEW', 'PENDING', 'APPROVED', 'REVERSED', 'REJECTED'];
type ConversionFilter = ConversionStatus | typeof NEEDS_REVIEW | typeof ALL;

const toFilter = (value: string): ConversionFilter =>
    STATUSES.find(status => status === value) ?? (value === ALL ? ALL : NEEDS_REVIEW);

const toListParams = (filter: ConversionFilter): { status?: ConversionStatus; needsReview?: boolean } => {
    if (filter === NEEDS_REVIEW) return { needsReview: true };
    if (filter === ALL) return {};
    return { status: filter };
};

export default function AdminConversionsPage() {
    const { t } = useTranslation();
    const { toasts, removeToast, success: toastSuccess } = useToast();
    // Default: the review queue (`needsReview=true` ⇒ UNDER_REVIEW or review_required, spec 9.2).
    const [filter, setFilter] = useState<ConversionFilter>(NEEDS_REVIEW);
    const [page, setPage] = useState(0);
    const [target, setTarget] = useState<ConversionReviewTarget | null>(null);

    const list = useApiQuery(
        () => adminConversionService.list({ ...toListParams(filter), page, size: PAGE_SIZE }),
        `admin-conversions:${filter}:${page}`,
    );
    const { reload } = list;
    // CREDIT/DISMISS etc. remove rows from the review queue: step back if the page fell past the end.
    const isClamping = usePageClamp(list.data, list.isLoading, page, setPage);
    const markRefocus = useRefocusAfterRefresh(list.data);

    const filterOptions = useMemo(() => [
        { value: NEEDS_REVIEW, label: t('admin.conversions.needsReview') },
        ...STATUSES.map(value => ({ value, label: t(`admin.conversions.statuses.${value}`) })),
        { value: ALL, label: t('admin.filterAll') },
    ], [t]);

    const handleFilterChange = useCallback((_name: string, value: string) => {
        setFilter(toFilter(value));
        setPage(0);
    }, []);

    const handleReviewRequest = useCallback((conversion: AdminConversionDto, action: ConversionReviewAction) => {
        setTarget({ conversion, action });
    }, []);
    const closeModal = useCallback(() => setTarget(null), []);
    const handleReviewed = useCallback(() => {
        setTarget(null);
        toastSuccess(t('admin.conversions.reviewed'));
        markRefocus();
        reload();
    }, [markRefocus, reload, t, toastSuccess]);

    const renderList = () => {
        if (list.error) return <ErrorState message={getApiErrorMessage(list.error, t)} onRetry={reload} />;
        if (!list.data) return <SkeletonRows />;
        if (list.data.content.length === 0) {
            if (list.isLoading || isClamping) return <SkeletonRows />;
            return <EmptyState message={filter === NEEDS_REVIEW ? t('admin.conversions.empty') : t('common.empty')} />;
        }
        return (
            <>
                <ConversionReviewTable conversions={list.data.content} onReview={handleReviewRequest} actionsDisabled={list.isLoading} />
                <Pagination page={list.data.page} onPageChange={setPage} disabled={list.isLoading} />
            </>
        );
    };

    return (
        <AdminLayout title={t('admin.conversions.title')}>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
            <div className="mb-4 max-w-xs">
                <SelectField name="filter" label={t('admin.conversions.filter')} value={filter} options={filterOptions} onValueChange={handleFilterChange} />
            </div>
            {renderList()}
            <ReviewConversionModal target={target} onClose={closeModal} onReviewed={handleReviewed} />
        </AdminLayout>
    );
}
