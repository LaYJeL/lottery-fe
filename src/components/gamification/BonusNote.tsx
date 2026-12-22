import { useTranslation } from 'react-i18next';
import { TrendingUp } from 'lucide-react';
import { gamificationService } from '../../api/gamificationService';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useFormatters } from '../../hooks/useFormatters';

/** The user's bonus above a list of offers. Extra information only: shows nothing without a bonus or on an error. */
export function BonusNote() {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const { data } = useApiQuery(gamificationService.getSummary, 'gamification');
    if (!data || data.totalBonusRate <= 0) return null;

    return (
        <p className="mb-4 flex items-start gap-2 rounded-xl border border-green-400/20 bg-green-500/10 p-3 text-sm text-green-100">
            <TrendingUp size={18} className="mt-0.5 shrink-0 text-green-300" aria-hidden="true" />
            <span>{t('gamification.bonus.note', { percent: fmt.percent(data.totalBonusRate) })}</span>
        </p>
    );
}
