import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Clock, Lock } from 'lucide-react';
import type { PointsBalanceDto } from '../../types/points';
import { useFormatters } from '../../hooks/useFormatters';
import { CountUp } from '../common/CountUp';
import { DebtNotice } from './DebtNotice';
import { ui } from '../../styles/classes';

interface PointsBalanceCardProps {
    balance: PointsBalanceDto;
}

interface AmountProps {
    label: string;
    value: number;
    hint?: string;
    icon: LucideIcon;
}

function Amount({ label, value, hint, icon: Icon }: AmountProps) {
    const fmt = useFormatters();
    return (
        <div>
            <dt className="flex items-center gap-2 text-sm text-slate-300">
                <Icon size={16} className="text-slate-400" aria-hidden="true" />
                <span>{label}</span>
            </dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums"><CountUp value={value} format={fmt.points} /></dd>
            {hint && <dd className="mt-1 text-xs text-slate-400">{hint}</dd>}
        </div>
    );
}

/** What can be spent now, then what is on its way and what is held; the no-cash-value note and the debt warning. */
export function PointsBalanceCard({ balance }: PointsBalanceCardProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    return (
        <section className={`${ui.card} flex h-full flex-col gap-6`} aria-label={t('points.title')}>
            <div>
                <p className="text-slate-300">{t('points.available')}</p>
                <p className="mt-2 font-display text-5xl font-semibold leading-none tracking-tight tabular-nums">
                    <CountUp value={balance.available} format={fmt.points} />
                </p>
            </div>
            <dl className="grid grid-cols-1 gap-6 border-t border-white/8 pt-6 sm:grid-cols-2">
                <Amount label={t('points.pending')} value={balance.pending} hint={t('points.pendingHint')} icon={Clock} />
                <Amount label={t('points.reserved')} value={balance.reserved} icon={Lock} />
            </dl>
            {balance.debt > 0 && <DebtNotice debt={balance.debt} />}
            <p className="mt-auto text-xs text-slate-400">{t('points.noCashValue')}</p>
        </section>
    );
}
