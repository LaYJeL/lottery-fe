import { useTranslation } from 'react-i18next';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { EmptyState } from '../../components/common/StateMessages';

// Placeholder route target (spec 11.5); the page body is implemented in the admin-pages stage (spec 11.6).
export default function AdminRedemptionOptionsPage() {
    const { t } = useTranslation();
    return (
        <AdminLayout title={t('admin.tabs.options')}>
            <EmptyState message={t('common.empty')} />
        </AdminLayout>
    );
}
