import { useTranslation } from 'react-i18next';
import { Badge, type BadgeVariant } from '../ui/Badge';
import { CopyButton } from '../common/CopyButton';
import type { RedemptionDto, RedemptionStatus } from '../../types/redemption';
import { useFormatters } from '../../hooks/useFormatters';
import { focusRing } from '../../styles/classes';

interface MyRedemptionsListProps {
    redemptions: RedemptionDto[];
    onCancel: (redemption: RedemptionDto) => void;
    onCopyError: () => void;
}

const STATUS_BADGE: Record<RedemptionStatus, BadgeVariant> = {
    PENDING: 'warning',
    APPROVED: 'success',
    REJECTED: 'error',
    CANCELLED: 'default',
};

export function MyRedemptionsList({ redemptions, onCancel, onCopyError }: MyRedemptionsListProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();

    return (
        <ul className="divide-y divide-white/5">
            {redemptions.map(redemption => (
                <li key={redemption.id} className="flex flex-col gap-3 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                            <p className="font-medium text-white">{redemption.optionTitle}</p>
                            <p className="text-sm text-slate-400">
                                {t('redemption.cost', { points: fmt.points(redemption.pointsCost) })}
                                {' · '}
                                {t('redemption.faceValue', { value: fmt.money(redemption.faceValue, redemption.faceCurrency) })}
                            </p>
                            <p className="text-xs text-slate-400">{fmt.dateTime(redemption.createdAt)}</p>
                        </div>
                        <Badge size="sm" variant={STATUS_BADGE[redemption.status]}>{t(`redemption.status.${redemption.status}`)}</Badge>
                    </div>

                    {redemption.status === 'APPROVED' && redemption.voucherCode && (
                        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/10 p-3">
                            <span className="text-sm text-green-200">{t('redemption.voucherCode')}:</span>
                            <code className="break-all rounded-md bg-slate-900/60 px-2 py-1 font-mono text-sm text-white">{redemption.voucherCode}</code>
                            <CopyButton value={redemption.voucherCode} label={t('redemption.copyCode')} onError={onCopyError} />
                        </div>
                    )}
                    {redemption.status === 'APPROVED' && redemption.fulfillmentReference && (
                        <p className="text-sm text-slate-300">
                            {t('redemption.reference')}: <span className="font-mono">{redemption.fulfillmentReference}</span>
                        </p>
                    )}
                    {redemption.status === 'REJECTED' && redemption.rejectionReason && (
                        <p className="text-sm text-red-200">{t('redemption.rejectionReason')}: {redemption.rejectionReason}</p>
                    )}
                    {redemption.status === 'PENDING' && (
                        <div>
                            <button
                                type="button"
                                onClick={() => onCancel(redemption)}
                                className={`rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 transition-colors hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-200 ${focusRing}`}
                            >
                                {t('redemption.cancel')}
                            </button>
                        </div>
                    )}
                </li>
            ))}
        </ul>
    );
}
