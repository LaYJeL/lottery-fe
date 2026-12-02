import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';
import { useFormatters } from '../../hooks/useFormatters';

interface DebtNoticeProps {
    debt: number;
}

export function DebtNotice({ debt }: DebtNoticeProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    return (
        <div role="status" className="flex items-start gap-3 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-yellow-400" aria-hidden="true" />
            <div>
                <p className="font-semibold text-yellow-300">{t('points.debtTitle')}</p>
                <p className="text-sm text-yellow-100/90">{t('points.debtText', { points: fmt.points(debt) })}</p>
            </div>
        </div>
    );
}
