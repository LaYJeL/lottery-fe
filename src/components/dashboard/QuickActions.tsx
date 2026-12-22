import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, ListChecks, ShoppingBag, Ticket, Trophy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { features } from '../../config/features';
import { focusRing, ui } from '../../styles/classes';
import { HexTile } from '../brand/HexTile';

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

/** Where points are earned. */
export function QuickActions() {
    const { t } = useTranslation();
    const legacy = features.legacyMoney;
    const actions = legacy ? LEGACY_ACTIONS : POINTS_ACTIONS;

    return (
        <section className={ui.card}>
            <h2 className={ui.sectionTitle}>{t(legacy ? 'dashboard.quickActions.legacyTitle' : 'dashboard.quickActions.title')}</h2>
            <p className="mt-1 text-sm text-slate-400">{t(legacy ? 'dashboard.quickActions.legacyText' : 'dashboard.quickActions.text')}</p>
            <ul className="-mx-3 mt-4 flex flex-col">
                {actions.map(({ to, labelKey, icon: Icon }) => (
                    <li key={to}>
                        <Link to={to} className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-white transition-colors hover:bg-white/8 ${focusRing}`}>
                            <HexTile><Icon size={18} /></HexTile>
                            <span className="flex-1">{t(labelKey)}</span>
                            <ArrowRight size={18} className="shrink-0 text-slate-400 transition-[color,transform] duration-300 ease-out-expo group-hover:text-white motion-safe:group-hover:translate-x-1" aria-hidden="true" />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
