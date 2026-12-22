import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { BadgeCheck } from 'lucide-react';
import { Button } from '../ui/Button';
import { PhoneCodeForm } from './PhoneCodeForm';
import type { PhoneVerificationState } from '../../hooks/usePhoneVerification';
import { ui } from '../../styles/classes';

interface PhoneVerificationFieldProps {
    phoneNumber: string;
    /** The number stored in the profile: codes are sent to this one, not to an unsaved edit. */
    savedPhoneNumber: string;
    isVerified: boolean;
    verificationState: PhoneVerificationState;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSendVerification: () => void;
    onConfirmVerification: () => void;
    onVerificationCodeChange: (code: string) => void;
}

/** Phone input plus the OTP send/confirm flow; errors are shown inline (no alert). */
export function PhoneVerificationField({
    phoneNumber,
    savedPhoneNumber,
    isVerified,
    verificationState,
    onInputChange,
    onSendVerification,
    onConfirmVerification,
    onVerificationCodeChange,
}: PhoneVerificationFieldProps) {
    const { t } = useTranslation();
    const phoneId = useId();
    const hintId = useId();
    const errorId = useId();

    const isEdited = phoneNumber !== savedPhoneNumber;
    const canVerify = !isEdited && savedPhoneNumber !== '' && !isVerified;
    const { sentAt, pending, error } = verificationState;

    return (
        <div>
            <label htmlFor={phoneId} className={ui.label}>{t('profile.phone')}</label>
            <div className="flex flex-col gap-2 sm:flex-row">
                <input
                    id={phoneId}
                    type="tel"
                    name="phoneNumber"
                    value={phoneNumber}
                    onChange={onInputChange}
                    className={`${ui.input} sm:flex-1`}
                    placeholder={t('profile.phonePlaceholder')}
                    autoComplete="tel"
                    aria-describedby={isEdited ? hintId : undefined}
                />
                {canVerify && sentAt === null && (
                    <Button type="button" variant="secondary" onClick={onSendVerification} isLoading={pending === 'send'}>
                        {t('profile.verifyPhone')}
                    </Button>
                )}
            </div>
            {isEdited && phoneNumber.trim() !== '' && (
                <p id={hintId} className="mt-2 text-sm text-slate-400">{t('profile.phoneSaveFirst')}</p>
            )}
            {!isEdited && isVerified && (
                <p role="status" className="mt-2 flex items-center gap-1.5 text-sm text-green-400">
                    <BadgeCheck size={16} aria-hidden="true" />
                    {t('profile.phoneConfirmed')}
                </p>
            )}
            {canVerify && sentAt !== null && (
                <PhoneCodeForm
                    phoneNumber={savedPhoneNumber}
                    sentAt={sentAt}
                    state={verificationState}
                    errorId={errorId}
                    onSend={onSendVerification}
                    onConfirm={onConfirmVerification}
                    onCodeChange={onVerificationCodeChange}
                />
            )}
            {canVerify && error && <p id={errorId} role="alert" className="mt-2 text-sm text-red-400">{error}</p>}
        </div>
    );
}
