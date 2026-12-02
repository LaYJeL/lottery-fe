import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AdminNav } from './AdminNav';
import { PageHeader } from '../common/PageHeader';
import { ui } from '../../styles/classes';

interface AdminLayoutProps {
    title: string;
    action?: ReactNode;
    children: ReactNode;
}

/** Shared frame for admin pages: admin title, section tabs, page heading. */
export function AdminLayout({ title, action, children }: AdminLayoutProps) {
    const { t } = useTranslation();
    return (
        <div className={ui.page}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-indigo-300">{t('admin.title')}</p>
            <AdminNav />
            <PageHeader title={title} action={action} />
            {children}
        </div>
    );
}
