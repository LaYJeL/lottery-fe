import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Clock, Lock, Sparkles } from 'lucide-react';
import type { PointsBalanceDto } from '../../types/points';
import { useFormatters } from '../../hooks/useFormatters';
import { DebtNotice } from './DebtNotice';
import { ui } from '../../styles/classes';

interface PointsBalanceCardProps {
    balance: PointsBalanceDto;
}

interface TileProps {
    label: string;
    value: string;
    hint?: string;
    icon: LucideIcon;
    accent: string;
    highlight?: boolean;
}

function BalanceTile({ label, value, hint, icon: Icon, accent, highlight = false }: TileProps) {
    return (
        <div className={`rounded-xl border p-4 ${highlight ? 'border-green-500/30 bg-green-500/10' : 'border-white/10 bg-white/5'}`}>
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-300">
                <Icon size={16} className={accent} aria-hidden="true" />
                <span>{label}</span>
            </div>
            <p className={`text-2xl font-bold tabular-nums sm:text-3xl ${highlight ? 'text-green-300' : 'text-white'}`}>{value}</p>
            {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
        </div>
    );
}

/** Pending / Available / Reserved tiles, the no-cash-value note and the debt warning. */
export function PointsBalanceCard({ balance }: PointsBalanceCardProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    return (
        <section className={`${ui.card} flex flex-col gap-4`} aria-label={t('points.title')}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <BalanceTile label={t('points.available')} value={fmt.points(balance.available)} icon={Sparkles} accent="text-green-400" highlight />
                <BalanceTile label={t('points.pending')} value={fmt.points(balance.pending)} hint={t('points.pendingHint')} icon={Clock} accent="text-yellow-400" />
                <BalanceTile label={t('points.reserved')} value={fmt.points(balance.reserved)} icon={Lock} accent="text-indigo-300" />
            </div>
            {balance.debt > 0 && <DebtNotice debt={balance.debt} />}
            <p className="text-xs text-slate-400">{t('points.noCashValue')}</p>
        </section>
    );
}
