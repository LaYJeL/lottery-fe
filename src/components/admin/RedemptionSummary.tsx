import { useTranslation } from 'react-i18next';
import type { AdminRedemptionDto } from '../../types/admin';
import { useFormatters } from '../../hooks/useFormatters';

interface RedemptionSummaryProps {
    redemption: AdminRedemptionDto;
}

/** What is being decided: reward, cost, face value and the requesting user. */
export function RedemptionSummary({ redemption }: RedemptionSummaryProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    return (
        <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
            <p className="font-semibold text-white">{redemption.optionTitle}</p>
            <p className="text-slate-300">
                {t('redemption.cost', { points: fmt.points(redemption.pointsCost) })}
                {' · '}
                {t('redemption.faceValue', { value: fmt.money(redemption.faceValue, redemption.faceCurrency) })}
            </p>
            <p className="mt-1 break-all text-slate-400">{redemption.userEmail ?? t('admin.noValue')}</p>
        </div>
    );
}
