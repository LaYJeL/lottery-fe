import { useTranslation } from 'react-i18next';
import { AdminTable } from './AdminTable';
import { RedemptionReviewRow, type RedemptionRowActions } from './RedemptionReviewRow';
import type { AdminRedemptionDto } from '../../types/admin';

interface RedemptionReviewTableProps extends RedemptionRowActions {
    redemptions: AdminRedemptionDto[];
    revealedCodes: Record<string, string>;
    revealingId: string | null;
    /** Disables the decision buttons while the list reloads (rows may be stale). */
    actionsDisabled?: boolean;
}

/** Admin redemption queue (spec 11.6): user, reward, cost, user stats, status/voucher, actions. */
export function RedemptionReviewTable({ redemptions, revealedCodes, revealingId, actionsDisabled = false, ...actions }: RedemptionReviewTableProps) {
    const { t } = useTranslation();
    const columns = [
        t('admin.redemptions.created'), t('admin.redemptions.user'), t('admin.redemptions.option'), t('admin.redemptions.cost'),
        t('admin.redemptions.userStats'), t('admin.redemptions.filterStatus'), t('admin.actions'),
    ];
    return (
        <AdminTable caption={t('admin.tabs.redemptions')} columns={columns}>
            {redemptions.map(redemption => (
                <RedemptionReviewRow
                    key={redemption.id}
                    redemption={redemption}
                    revealedCode={revealedCodes[redemption.id]}
                    isRevealing={revealingId === redemption.id}
                    actionsDisabled={actionsDisabled}
                    {...actions}
                />
            ))}
        </AdminTable>
    );
}
