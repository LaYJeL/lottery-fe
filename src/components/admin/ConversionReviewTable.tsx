import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge, type BadgeVariant } from '../ui/Badge';
import { Button, type ButtonVariant } from '../ui/Button';
import { AdminTable } from './AdminTable';
import type { AdminConversionDto, ConversionReviewAction } from '../../types/admin';
import type { ConversionStatus } from '../../types/points';
import { useFormatters } from '../../hooks/useFormatters';
import { conversionReviewActions, REVIEW_ACTION_LABEL } from '../../utils/admin';
import { ui } from '../../styles/classes';

export type ReviewRequestHandler = (conversion: AdminConversionDto, action: ConversionReviewAction) => void;

interface ConversionReviewTableProps {
    conversions: AdminConversionDto[];
    onReview: ReviewRequestHandler;
    /** Disables the review buttons while the list reloads (rows may be stale). */
    actionsDisabled?: boolean;
}

const STATUS_BADGE: Record<ConversionStatus, BadgeVariant> = {
    PENDING: 'warning',
    APPROVED: 'success',
    REVERSED: 'error',
    UNDER_REVIEW: 'info',
    REJECTED: 'error',
};

const ACTION_VARIANT: Record<ConversionReviewAction, ButtonVariant> = {
    CREDIT: 'success',
    REJECT: 'danger',
    APPLY_REVERSAL: 'danger',
    DISMISS: 'secondary',
};

/** Review queue rows (spec 11.6); only the actions valid for the row's state are offered (spec 8.4). */
export function ConversionReviewTable({ conversions, onReview, actionsDisabled = false }: ConversionReviewTableProps) {
    const { t } = useTranslation();
    const columns = [
        t('admin.conversions.created'), t('admin.conversions.network'), t('admin.conversions.user'), t('admin.conversions.payout'),
        t('admin.conversions.points'), t('admin.conversions.status'), t('admin.conversions.reason'), t('admin.conversions.attempts'),
        t('admin.actions'),
    ];
    return (
        <AdminTable caption={t('admin.conversions.title')} columns={columns}>
            {conversions.map(conversion => (
                <ConversionRow key={conversion.id} conversion={conversion} onReview={onReview} actionsDisabled={actionsDisabled} />
            ))}
        </AdminTable>
    );
}

interface ConversionRowProps {
    conversion: AdminConversionDto;
    onReview: ReviewRequestHandler;
    actionsDisabled: boolean;
}

const ConversionRow = memo(function ConversionRow({ conversion, onReview, actionsDisabled }: ConversionRowProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const actions = conversionReviewActions(conversion);

    return (
        <tr data-testid={`conversion-${conversion.id}`}>
            <td className={`${ui.td} whitespace-nowrap`}>{fmt.dateTime(conversion.createdAt)}</td>
            <td className={ui.td}>
                <p className="text-white">{conversion.networkCode}</p>
                {conversion.offerName && <p className="text-xs text-slate-400">{conversion.offerName}</p>}
                <p className={`${ui.mono} text-slate-400`} title={t('admin.conversions.txnId')}>{conversion.externalTxnId}</p>
            </td>
            <td className={ui.td}><p className={ui.mono}>{conversion.userId}</p></td>
            <td className={`${ui.td} whitespace-nowrap tabular-nums`}>{fmt.money(conversion.payoutAmount, conversion.payoutCurrency)}</td>
            <td className={`${ui.td} whitespace-nowrap tabular-nums`}>
                <p>{t('redemption.cost', { points: fmt.points(conversion.rewardPoints) })}</p>
                {conversion.bonusPoints > 0 && (
                    <p className="text-xs text-slate-400">{t('gamification.bonus.included', { points: fmt.points(conversion.bonusPoints) })}</p>
                )}
            </td>
            <td className={ui.td}>
                <div className="flex flex-col items-start gap-1">
                    <Badge size="sm" variant={STATUS_BADGE[conversion.status]}>{t(`admin.conversions.statuses.${conversion.status}`)}</Badge>
                    {conversion.reviewRequired && <Badge size="sm" variant="warning">{t('admin.conversions.reviewRequired')}</Badge>}
                </div>
            </td>
            <td className={`${ui.td} min-w-48 text-xs`}>{conversion.reviewReason ?? conversion.reversalReason ?? t('admin.noValue')}</td>
            <td className={`${ui.td} tabular-nums`}>{conversion.releaseAttempts}</td>
            <td className={ui.td}>
                <div className="flex min-w-32 flex-col gap-2">
                    {actions.map(action => (
                        <Button key={action} size="sm" variant={ACTION_VARIANT[action]} disabled={actionsDisabled} onClick={() => onReview(conversion, action)}>
                            {t(REVIEW_ACTION_LABEL[action])}
                        </Button>
                    ))}
                </div>
            </td>
        </tr>
    );
});
