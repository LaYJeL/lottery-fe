import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { adminRedemptionOptionService } from '../../api/adminRedemptionOptionService';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { RedemptionOptionFormModal } from '../../components/admin/RedemptionOptionFormModal';
import { RedemptionOptionTable } from '../../components/admin/RedemptionOptionTable';
import { SkeletonRows } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/StateMessages';
import { Button } from '../../components/ui/Button';
import { ToastContainer } from '../../components/ui/Toast';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useToast } from '../../hooks/useToast';
import type { AdminRedemptionOptionDto } from '../../types/admin';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';

type Editing = { option: AdminRedemptionOptionDto | null } | null;

export default function AdminRedemptionOptionsPage() {
    const { t } = useTranslation();
    const { toasts, removeToast, success: toastSuccess } = useToast();
    const [editing, setEditing] = useState<Editing>(null);
    const list = useApiQuery(adminRedemptionOptionService.list, 'admin-redemption-options');
    const { reload } = list;

    const openCreate = useCallback(() => setEditing({ option: null }), []);
    const openEdit = useCallback((option: AdminRedemptionOptionDto) => setEditing({ option }), []);
    const closeModal = useCallback(() => setEditing(null), []);
    const handleSaved = useCallback(() => {
        setEditing(null);
        toastSuccess(t('admin.options.saved'));
        reload();
    }, [reload, t, toastSuccess]);

    const renderList = () => {
        if (list.error) return <ErrorState message={getApiErrorMessage(list.error, t)} onRetry={reload} />;
        if (!list.data) return <SkeletonRows />;
        if (list.data.length === 0) return <EmptyState message={t('admin.options.empty')} />;
        return <RedemptionOptionTable options={list.data} onEdit={openEdit} />;
    };

    return (
        <AdminLayout
            title={t('admin.tabs.options')}
            action={<Button leftIcon={<Plus size={18} aria-hidden="true" />} onClick={openCreate}>{t('admin.options.create')}</Button>}
        >
            <ToastContainer toasts={toasts} onRemove={removeToast} />
            {renderList()}
            <RedemptionOptionFormModal isOpen={editing !== null} option={editing?.option ?? null} onClose={closeModal} onSaved={handleSaved} />
        </AdminLayout>
    );
}
