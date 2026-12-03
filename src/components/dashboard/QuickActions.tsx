import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ClipboardList, ListChecks, ShoppingBag, Ticket, Trophy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { features } from '../../config/features';
import { focusRing } from '../../styles/classes';

interface QuickAction {
    to: string;
    labelKey: string;
    icon: LucideIcon;
}

const POINTS_ACTIONS: QuickAction[] = [
    { to: '/offers', labelKey: 'dashboard.quickActions.offers', icon: ShoppingBag },
    { to: '/offerwall', labelKey: 'dashboard.quickActions.offerwall', icon: ClipboardList },
    { to: '/tasks', labelKey: 'dashboard.quickActions.tasks', icon: ListChecks },
];

const LEGACY_ACTIONS: QuickAction[] = [
    { to: '/lotteries', labelKey: 'dashboard.quickActions.lotteries', icon: Ticket },
    { to: '/competitions', labelKey: 'dashboard.quickActions.competitions', icon: Trophy },
    { to: '/tasks', labelKey: 'dashboard.quickActions.tasks', icon: ListChecks },
];

export function QuickActions() {
    const { t } = useTranslation();
    const legacy = features.legacyMoney;
    const actions = legacy ? LEGACY_ACTIONS : POINTS_ACTIONS;

    return (
        <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-indigo-600 to-purple-600 p-6 text-white shadow-xl shadow-indigo-950/40 sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
            <div className="relative">
                <h2 className="mb-2 text-xl font-semibold sm:text-2xl">
                    {t(legacy ? 'dashboard.quickActions.legacyTitle' : 'dashboard.quickActions.title')}
                </h2>
                <p className="mb-6 max-w-2xl text-white/80">
                    {t(legacy ? 'dashboard.quickActions.legacyText' : 'dashboard.quickActions.text')}
                </p>
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    {actions.map(({ to, labelKey, icon: Icon }, index) => (
                        <Link
                            key={to}
                            to={to}
                            className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold transition-colors ${focusRing} ${
                                index === 0 ? 'bg-white text-indigo-700 hover:bg-indigo-50' : 'border border-white/30 bg-white/15 hover:bg-white/25'
                            }`}
                        >
                            <Icon size={18} aria-hidden="true" />
                            {t(labelKey)}
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
