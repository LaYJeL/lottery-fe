import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { adminNetworkService } from '../../api/adminNetworkService';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { NetworkFormModal } from '../../components/admin/NetworkFormModal';
import { NetworkTable } from '../../components/admin/NetworkTable';
import { SkeletonRows } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/StateMessages';
import { Button } from '../../components/ui/Button';
import { ToastContainer } from '../../components/ui/Toast';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useToast } from '../../hooks/useToast';
import type { AdminNetworkDto } from '../../types/admin';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';

type Editing = { network: AdminNetworkDto | null } | null;

export default function AdminNetworksPage() {
    const { t } = useTranslation();
    const { toasts, removeToast, success: toastSuccess, error: toastError } = useToast();
    const [editing, setEditing] = useState<Editing>(null);
    const list = useApiQuery(adminNetworkService.list, 'admin-networks');
    const { reload } = list;

    const openCreate = useCallback(() => setEditing({ network: null }), []);
    const openEdit = useCallback((network: AdminNetworkDto) => setEditing({ network }), []);
    const closeModal = useCallback(() => setEditing(null), []);
    const handleCopyError = useCallback(() => toastError(t('errors.unexpected')), [t, toastError]);
    const handleSaved = useCallback(() => {
        setEditing(null);
        toastSuccess(t('admin.networks.saved'));
        reload();
    }, [reload, t, toastSuccess]);

    const renderList = () => {
        if (list.error) return <ErrorState message={getApiErrorMessage(list.error, t)} onRetry={reload} />;
        if (!list.data) return <SkeletonRows />;
        if (list.data.length === 0) return <EmptyState message={t('admin.networks.empty')} />;
        return <NetworkTable networks={list.data} onEdit={openEdit} onCopyError={handleCopyError} />;
    };

    return (
        <AdminLayout
            title={t('admin.tabs.networks')}
            action={<Button leftIcon={<Plus size={18} aria-hidden="true" />} onClick={openCreate}>{t('admin.networks.create')}</Button>}
        >
            <ToastContainer toasts={toasts} onRemove={removeToast} />
            {renderList()}
            <NetworkFormModal isOpen={editing !== null} network={editing?.network ?? null} onClose={closeModal} onSaved={handleSaved} />
        </AdminLayout>
    );
}
