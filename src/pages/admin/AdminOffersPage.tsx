import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { adminNetworkService } from '../../api/adminNetworkService';
import { adminOfferService } from '../../api/adminOfferService';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { OfferFormModal } from '../../components/admin/OfferFormModal';
import { OfferTable } from '../../components/admin/OfferTable';
import { SelectField } from '../../components/admin/form/FormFields';
import { Pagination } from '../../components/common/Pagination';
import { SkeletonRows } from '../../components/common/Skeletons';
import { EmptyState, ErrorState } from '../../components/common/StateMessages';
import { Button } from '../../components/ui/Button';
import { ToastContainer } from '../../components/ui/Toast';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useFormatters } from '../../hooks/useFormatters';
import { useToast } from '../../hooks/useToast';
import type { AdminOfferDto } from '../../types/admin';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';

const PAGE_SIZE = 20;
type Editing = { offer: AdminOfferDto | null } | null;

export default function AdminOffersPage() {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const { toasts, removeToast, success: toastSuccess } = useToast();
    const [networkId, setNetworkId] = useState('');
    const [page, setPage] = useState(0);
    const [editing, setEditing] = useState<Editing>(null);

    const networks = useApiQuery(adminNetworkService.list, 'admin-networks');
    const offers = useApiQuery(
        () => adminOfferService.list({ networkId: networkId || undefined, page, size: PAGE_SIZE }),
        `admin-offers:${networkId}:${page}`,
    );
    const { reload } = offers;

    // Offers can only be added to GENERIC networks (spec 9.2 NETWORK_NOT_SUPPORTED), so only those are offered.
    const genericNetworks = useMemo(() => (networks.data ?? []).filter(network => network.adapterType === 'GENERIC'), [networks.data]);
    const filterOptions = useMemo(() => [
        { value: '', label: t('admin.offers.allNetworks') },
        ...genericNetworks.map(network => ({ value: network.id, label: `${network.name} (${network.code})` })),
    ], [genericNetworks, t]);

    const handleFilterChange = useCallback((_name: string, value: string) => {
        setNetworkId(value);
        setPage(0);
    }, []);
    const openCreate = useCallback(() => setEditing({ offer: null }), []);
    const openEdit = useCallback((offer: AdminOfferDto) => setEditing({ offer }), []);
    const closeModal = useCallback(() => setEditing(null), []);
    const handleSaved = useCallback((offer: AdminOfferDto) => {
        setEditing(null);
        toastSuccess(t('admin.offers.savedWithMax', { points: fmt.points(offer.maxRewardPoints) }));
        reload();
    }, [fmt, reload, t, toastSuccess]);

    const renderList = () => {
        if (offers.error) return <ErrorState message={getApiErrorMessage(offers.error, t)} onRetry={reload} />;
        if (!offers.data) return <SkeletonRows />;
        if (offers.data.content.length === 0) return <EmptyState message={t('admin.offers.empty')} />;
        return (
            <>
                <OfferTable offers={offers.data.content} onEdit={openEdit} />
                <Pagination page={offers.data.page} onPageChange={setPage} disabled={offers.isLoading} />
            </>
        );
    };

    const canCreate = genericNetworks.length > 0;

    return (
        <AdminLayout
            title={t('admin.tabs.offers')}
            action={<Button leftIcon={<Plus size={18} aria-hidden="true" />} onClick={openCreate} disabled={!canCreate}>{t('admin.offers.create')}</Button>}
        >
            <ToastContainer toasts={toasts} onRemove={removeToast} />
            {networks.error != null && (
                <div className="mb-4"><ErrorState message={getApiErrorMessage(networks.error, t)} onRetry={networks.reload} /></div>
            )}
            {networks.data && !canCreate && <p className="mb-4 text-sm text-yellow-300" role="status">{t('admin.offers.noGenericNetworks')}</p>}
            <div className="mb-4 max-w-xs">
                <SelectField name="networkId" label={t('admin.offers.network')} value={networkId} options={filterOptions} onValueChange={handleFilterChange} />
            </div>
            {renderList()}
            <OfferFormModal
                isOpen={editing !== null}
                offer={editing?.offer ?? null}
                networks={genericNetworks}
                defaultNetworkId={networkId}
                onClose={closeModal}
                onSaved={handleSaved}
            />
        </AdminLayout>
    );
}
