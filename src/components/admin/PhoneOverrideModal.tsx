import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '../ui/Modal';
import { NoteForm } from './form/NoteForm';
import { adminUserService } from '../../api/adminUserService';
import type { AdminPhoneVerificationDto } from '../../types/admin';

export interface PhoneOverrideTarget {
    userId: string;
    userEmail: string | null;
    userPhone: string | null;
}

interface PhoneOverrideModalProps {
    /** User whose phone is marked verified; null = closed. */
    target: PhoneOverrideTarget | null;
    onClose: () => void;
    onVerified: (result: AdminPhoneVerificationDto) => void;
}

/** Spec 9.2: reason required, ≤ 500 (audited override). */
const MAX_REASON = 500;

export function PhoneOverrideModal({ target, onClose, onVerified }: PhoneOverrideModalProps) {
    const { t } = useTranslation();
    const userId = target?.userId;
    const verify = useCallback(
        (reason: string) => adminUserService.setPhoneVerification(userId ?? '', { verified: true, reason }),
        [userId],
    );

    return (
        <Modal isOpen={target !== null} onClose={onClose} title={t('admin.redemptions.verifyPhoneTitle')} size="lg">
            {target && (
                <NoteForm
                    key={target.userId}
                    label={t('admin.redemptions.verifyPhoneReason')}
                    submitLabel={t('admin.redemptions.verifyPhone')}
                    maxLength={MAX_REASON}
                    onSubmit={verify}
                    onSuccess={onVerified}
                    onCancel={onClose}
                >
                    <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
                        <p className="break-all text-white">{target.userEmail ?? t('admin.noValue')}</p>
                        <p className="font-mono text-slate-300">{target.userPhone ?? t('admin.redemptions.noPhone')}</p>
                    </div>
                </NoteForm>
            )}
        </Modal>
    );
}
