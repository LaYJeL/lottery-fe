import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { redemptionService } from '../../api/redemptionService';
import type { RedemptionDto, RedemptionOptionDto } from '../../types/redemption';
import { useFormatters } from '../../hooks/useFormatters';
import { getApiErrorMessage, hasErrorCode } from '../../utils/apiErrorMessage';
import { newIdempotencyKey } from '../../utils/idempotency';
import { isRecentAuth, requestReauth } from '../../utils/reauth';

interface RedeemConfirmModalProps {
    /** The option being redeemed; null = closed. */
    option: RedemptionOptionDto | null;
    available: number;
    onClose: () => void;
    onSuccess: (redemption: RedemptionDto) => void;
}

export function RedeemConfirmModal({ option, available, onClose, onSuccess }: RedeemConfirmModalProps) {
    const { t } = useTranslation();
    // Held here, not in the content, so the dialog cannot be dismissed (Escape, backdrop, X) while the POST is in
    // flight: closing would unmount the content and a failure would then vanish without a message.
    const [isSubmitting, setIsSubmitting] = useState(false);
    return (
        <Modal isOpen={option !== null} onClose={onClose} closeDisabled={isSubmitting} title={t('redemption.confirmTitle')}>
            {/* Mounted per opening: the idempotency key and re-auth state live exactly as long as the modal is open. */}
            {option && (
                <ConfirmContent
                    key={option.id}
                    option={option}
                    available={available}
                    isSubmitting={isSubmitting}
                    onSubmittingChange={setIsSubmitting}
                    onClose={onClose}
                    onSuccess={onSuccess}
                />
            )}
        </Modal>
    );
}

interface ConfirmContentProps {
    option: RedemptionOptionDto;
    available: number;
    isSubmitting: boolean;
    onSubmittingChange: (isSubmitting: boolean) => void;
    onClose: () => void;
    onSuccess: (redemption: RedemptionDto) => void;
}

function ConfirmContent({ option, available, isSubmitting, onSubmittingChange, onClose, onSuccess }: ConfirmContentProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    // Generated when the modal opens and reused for every retry of this submission (spec 8.1, 11.6).
    const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey);
    const [needsReauth, setNeedsReauth] = useState(() => !isRecentAuth());
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        onSubmittingChange(true);
        setError(null);
        try {
            const redemption = await redemptionService.createRedemption({ optionId: option.id }, idempotencyKey);
            setIdempotencyKey(newIdempotencyKey());
            onSuccess(redemption);
        } catch (err) {
            if (hasErrorCode(err, 'REAUTH_REQUIRED')) {
                setNeedsReauth(true);
            } else {
                setError(getApiErrorMessage(err, t));
            }
        } finally {
            onSubmittingChange(false);
        }
    };

    const points = fmt.points(option.pointsCost);

    return (
        <div className="flex flex-col gap-4">
            <p className="text-slate-200">{t('redemption.confirmText', { title: option.title, points })}</p>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-bold tabular-nums text-indigo-200">{t('redemption.cost', { points })}</p>
                <p className="text-sm text-slate-400">{t('redemption.faceValue', { value: fmt.money(option.faceValue, option.faceCurrency) })}</p>
                <p className="mt-3 border-t border-white/10 pt-3 text-sm font-medium text-slate-200">
                    {t('redemption.remaining', { points: fmt.points(Math.max(available - option.pointsCost, 0)) })}
                </p>
            </div>

            {error && (
                <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>
            )}

            {needsReauth ? (
                <div className="flex flex-col gap-3 rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-4" role="status">
                    <div className="flex items-center gap-2 font-semibold text-indigo-100">
                        <ShieldCheck size={18} aria-hidden="true" />
                        {t('redemption.reauthTitle')}
                    </div>
                    <p className="text-sm text-indigo-100/90">{t('redemption.reauthText')}</p>
                    <Button onClick={requestReauth}>{t('redemption.reauthButton')}</Button>
                </div>
            ) : (
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>{t('common.cancel')}</Button>
                    <Button onClick={handleSubmit} isLoading={isSubmitting} disabled={isSubmitting}>
                        {isSubmitting ? t('redemption.submitting') : t('redemption.redeem')}
                    </Button>
                </div>
            )}
        </div>
    );
}
