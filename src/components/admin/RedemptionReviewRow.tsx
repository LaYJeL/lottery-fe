import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge, type BadgeVariant } from '../ui/Badge';
import { Button } from '../ui/Button';
import { CopyButton } from '../common/CopyButton';
import { AdminUserStatsCell } from './AdminUserStatsCell';
import type { AdminRedemptionDto } from '../../types/admin';
import type { RedemptionStatus } from '../../types/redemption';
import { useFormatters } from '../../hooks/useFormatters';
import { ui } from '../../styles/classes';

export interface RedemptionRowActions {
    onApprove: (redemption: AdminRedemptionDto) => void;
    onReject: (redemption: AdminRedemptionDto) => void;
    onVerifyPhone: (redemption: AdminRedemptionDto) => void;
    onShowCode: (redemption: AdminRedemptionDto) => void;
    onCopyError: () => void;
}

interface RedemptionReviewRowProps extends RedemptionRowActions {
    redemption: AdminRedemptionDto;
    /** Full voucher code once "Show code" loaded it; the list itself only has the masked code. */
    revealedCode: string | undefined;
    isRevealing: boolean;
    actionsDisabled: boolean;
}

const STATUS_BADGE: Record<RedemptionStatus, BadgeVariant> = {
    PENDING: 'warning',
    APPROVED: 'success',
    REJECTED: 'error',
    CANCELLED: 'default',
};

export const RedemptionReviewRow = memo(function RedemptionReviewRow({
    redemption, revealedCode, isRevealing, actionsDisabled, onApprove, onReject, onVerifyPhone, onShowCode, onCopyError,
}: RedemptionReviewRowProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const isPending = redemption.status === 'PENDING';

    return (
        <tr data-testid={`redemption-${redemption.id}`}>
            <td className={`${ui.td} whitespace-nowrap`}>{fmt.dateTime(redemption.createdAt)}</td>
            <td className={ui.td}>
                <p className="break-all text-white">{redemption.userEmail ?? t('admin.noValue')}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-300">{redemption.userPhone ?? t('admin.redemptions.noPhone')}</span>
                    <Badge size="sm" variant={redemption.phoneVerified ? 'success' : 'warning'}>
                        {redemption.phoneVerified ? t('admin.redemptions.phoneOk') : t('admin.redemptions.phoneNotVerified')}
                    </Badge>
                </div>
                <p className={`${ui.mono} mt-1 text-slate-400`}>{redemption.userId}</p>
            </td>
            <td className={ui.td}>
                <p className="text-white">{redemption.optionTitle}</p>
                <p className="text-xs text-slate-400">{fmt.money(redemption.faceValue, redemption.faceCurrency)}</p>
            </td>
            <td className={`${ui.td} whitespace-nowrap tabular-nums`}>{t('redemption.cost', { points: fmt.points(redemption.pointsCost) })}</td>
            <td className={ui.td}><AdminUserStatsCell stats={redemption.userStats} /></td>
            <td className={ui.td}>
                <Badge size="sm" variant={STATUS_BADGE[redemption.status]}>{t(`admin.redemptions.statuses.${redemption.status}`)}</Badge>
                {redemption.voucherCode && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <code className="break-all rounded bg-slate-900/60 px-2 py-0.5 font-mono text-xs text-white">{revealedCode ?? redemption.voucherCode}</code>
                        {revealedCode
                            ? <CopyButton value={revealedCode} label={t('admin.redemptions.copyCode')} onError={onCopyError} />
                            : <Button size="sm" variant="ghost" isLoading={isRevealing} onClick={() => onShowCode(redemption)}>{t('admin.redemptions.showCode')}</Button>}
                    </div>
                )}
                {redemption.fulfillmentReference && (
                    <p className="mt-1 text-xs text-slate-300">{t('admin.redemptions.reference')}: <span className="font-mono">{redemption.fulfillmentReference}</span></p>
                )}
                {redemption.rejectionReason && <p className="mt-1 text-xs text-red-200">{t('redemption.rejectionReason')}: {redemption.rejectionReason}</p>}
                {redemption.adminNote && <p className="mt-1 text-xs text-slate-400">{t('admin.redemptions.note')}: {redemption.adminNote}</p>}
            </td>
            <td className={ui.td}>
                <div className="flex min-w-32 flex-col gap-2">
                    {isPending && <Button size="sm" variant="success" disabled={actionsDisabled} onClick={() => onApprove(redemption)}>{t('admin.redemptions.approve')}</Button>}
                    {isPending && <Button size="sm" variant="danger" disabled={actionsDisabled} onClick={() => onReject(redemption)}>{t('admin.redemptions.reject')}</Button>}
                    {!redemption.phoneVerified && (
                        <Button size="sm" variant="secondary" disabled={actionsDisabled} onClick={() => onVerifyPhone(redemption)}>{t('admin.redemptions.verifyPhone')}</Button>
                    )}
                </div>
            </td>
        </tr>
    );
});
