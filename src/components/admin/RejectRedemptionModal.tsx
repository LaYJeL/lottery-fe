import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '../ui/Modal';
import { NoteForm } from './form/NoteForm';
import { RedemptionSummary } from './RedemptionSummary';
import { adminRedemptionService } from '../../api/adminRedemptionService';
import type { AdminRedemptionDto } from '../../types/admin';

interface RejectRedemptionModalProps {
    /** Redemption to reject; null = closed. */
    redemption: AdminRedemptionDto | null;
    onClose: () => void;
    onRejected: (redemption: AdminRedemptionDto) => void;
}

/** `rejection_reason` column size (spec 8.3: required, ≤ 500). */
const MAX_REASON = 500;

export function RejectRedemptionModal({ redemption, onClose, onRejected }: RejectRedemptionModalProps) {
    const { t } = useTranslation();
    const redemptionId = redemption?.id;
    const reject = useCallback(
        (reason: string) => adminRedemptionService.reject(redemptionId ?? '', { reason }),
        [redemptionId],
    );

    return (
        <Modal isOpen={redemption !== null} onClose={onClose} title={t('admin.redemptions.rejectTitle')} size="lg">
            {redemption && (
                <NoteForm
                    key={redemption.id}
                    label={t('admin.redemptions.reason')}
                    submitLabel={t('admin.redemptions.reject')}
                    maxLength={MAX_REASON}
                    variant="danger"
                    onSubmit={reject}
                    onSuccess={onRejected}
                    onCancel={onClose}
                >
                    <RedemptionSummary redemption={redemption} />
                </NoteForm>
            )}
        </Modal>
    );
}
