import { useTranslation } from 'react-i18next';
import { Gift, Headset, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { features } from '../../config/features';
import { ui } from '../../styles/classes';
import { HexTile } from '../brand/HexTile';

interface Benefit {
    key: 'support' | 'rewards' | 'limits';
    icon: LucideIcon;
}

// Competition and deposit/withdraw benefits belong to the frozen legacy features.
const BENEFITS: Benefit[] = [
    { key: 'support', icon: Headset },
    ...(features.legacyMoney ? [
        { key: 'rewards', icon: Gift } as const,
        { key: 'limits', icon: Wallet } as const,
    ] : []),
];

export function ReputationBenefits() {
    const { t } = useTranslation();
    return (
        <section className={ui.card}>
            <h2 className={`${ui.sectionTitle} mb-5`}>{t('tasks.benefits.title')}</h2>
            <ul className="flex flex-wrap gap-x-10 gap-y-6">
                {BENEFITS.map(({ key, icon: Icon }) => (
                    <li key={key} className="flex max-w-sm items-start gap-4">
                        <HexTile><Icon size={18} /></HexTile>
                        <div>
                            <p className="font-medium text-white">{t(`tasks.benefits.${key}.title`)}</p>
                            <p className="text-sm text-slate-400">{t(`tasks.benefits.${key}.text`)}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}
