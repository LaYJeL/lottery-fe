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
        <p className="mb-6 flex items-start gap-2 text-sm font-medium text-green-300">
            <TrendingUp size={18} className="mt-px shrink-0" aria-hidden="true" />
            <span>{t('gamification.bonus.note', { percent: fmt.percent(data.totalBonusRate) })}</span>
        </p>
    );
}
