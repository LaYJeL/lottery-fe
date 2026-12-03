import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { focusRing } from '../../styles/classes';

const TABS = [
    { to: '/admin/redemptions', labelKey: 'admin.tabs.redemptions' },
    { to: '/admin/conversions', labelKey: 'admin.tabs.conversions' },
    { to: '/admin/redemption-options', labelKey: 'admin.tabs.options' },
    { to: '/admin/networks', labelKey: 'admin.tabs.networks' },
    { to: '/admin/offers', labelKey: 'admin.tabs.offers' },
] as const;

/** Tab links between the admin pages (spec 11.6). */
export function AdminNav() {
    const { t } = useTranslation();
    return (
        <nav aria-label={t('admin.sections')} className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <ul className="flex min-w-max gap-1 rounded-2xl border border-white/10 bg-slate-800/60 p-1">
                {TABS.map(tab => (
                    <li key={tab.to}>
                        <NavLink
                            to={tab.to}
                            className={({ isActive }) => `block rounded-xl px-4 py-2 text-sm font-medium transition-colors ${focusRing} ${
                                isActive ? 'bg-indigo-600 text-white shadow' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                            }`}
                        >
                            {t(tab.labelKey)}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
