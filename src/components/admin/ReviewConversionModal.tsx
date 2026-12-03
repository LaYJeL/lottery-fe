import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '../ui/Modal';
import type { ButtonVariant } from '../ui/Button';
import { NoteForm } from './form/NoteForm';
import { adminConversionService } from '../../api/adminConversionService';
import type { AdminConversionDto, ConversionReviewAction } from '../../types/admin';
import { useFormatters } from '../../hooks/useFormatters';
import { REVIEW_ACTION_LABEL } from '../../utils/admin';

export interface ConversionReviewTarget {
    conversion: AdminConversionDto;
    action: ConversionReviewAction;
}

interface ReviewConversionModalProps {
    /** Conversion + chosen action; null = closed. */
    target: ConversionReviewTarget | null;
    onClose: () => void;
    onReviewed: (conversion: AdminConversionDto) => void;
}

/** Spec 8.4: note required, ≤ 500. */
const MAX_NOTE = 500;

const SUBMIT_VARIANT: Record<ConversionReviewAction, ButtonVariant> = {
    CREDIT: 'success',
    REJECT: 'danger',
    APPLY_REVERSAL: 'danger',
    DISMISS: 'primary',
};

export function ReviewConversionModal({ target, onClose, onReviewed }: ReviewConversionModalProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const conversionId = target?.conversion.id;
    const action = target?.action;
    const review = useCallback(
        (note: string) => adminConversionService.review(conversionId ?? '', { action: action ?? 'DISMISS', note }),
        [conversionId, action],
    );

    return (
        <Modal isOpen={target !== null} onClose={onClose} title={t('admin.conversions.reviewTitle')} size="lg">
            {target && (
                <NoteForm
                    key={`${target.conversion.id}:${target.action}`}
                    label={t('admin.conversions.note')}
                    submitLabel={t(REVIEW_ACTION_LABEL[target.action])}
                    maxLength={MAX_NOTE}
                    variant={SUBMIT_VARIANT[target.action]}
                    onSubmit={review}
                    onSuccess={onReviewed}
                    onCancel={onClose}
                >
                    <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
                        <p className="font-semibold text-white">
                            {target.conversion.networkCode}
                            {' · '}
                            {t('redemption.cost', { points: fmt.points(target.conversion.rewardPoints) })}
                        </p>
                        <p className="break-all font-mono text-xs text-slate-400">{target.conversion.externalTxnId}</p>
                        <p className="mt-2 text-slate-200">{t(`admin.conversions.actionHelp.${target.action}`)}</p>
                    </div>
                </NoteForm>
            )}
        </Modal>
    );
}
