import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { redemptionService } from '../../api/redemptionService';
import type { RedemptionDto } from '../../types/redemption';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';

interface CancelRedemptionModalProps {
    /** Redemption to cancel; null = closed. */
    redemption: RedemptionDto | null;
    onClose: () => void;
    onCancelled: () => void;
}

/** Confirmation dialog for cancelling a PENDING redemption (no window.confirm). */
export function CancelRedemptionModal({ redemption, onClose, onCancelled }: CancelRedemptionModalProps) {
    const { t } = useTranslation();
    return (
        <Modal isOpen={redemption !== null} onClose={onClose} title={t('redemption.cancel')} size="sm">
            {redemption && <CancelContent key={redemption.id} redemption={redemption} onClose={onClose} onCancelled={onCancelled} />}
        </Modal>
    );
}

interface CancelContentProps {
    redemption: RedemptionDto;
    onClose: () => void;
    onCancelled: () => void;
}

function CancelContent({ redemption, onClose, onCancelled }: CancelContentProps) {
    const { t } = useTranslation();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleConfirm = async () => {
        setIsSubmitting(true);
        setError(null);
        try {
            await redemptionService.cancelRedemption(redemption.id);
            onCancelled();
        } catch (err) {
            setError(getApiErrorMessage(err, t));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col gap-4">
            <p className="text-slate-200">{t('redemption.cancelConfirm')}</p>
            {error && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>{t('redemption.keep')}</Button>
                <Button variant="danger" onClick={handleConfirm} isLoading={isSubmitting} disabled={isSubmitting}>
                    {t('redemption.cancel')}
                </Button>
            </div>
        </div>
    );
}
