import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/Button';
import { ui } from '../../styles/classes';

export interface VerificationState {
    isSent: boolean;
    code: string;
    isLoading: boolean;
    error: string;
}

interface PhoneVerificationFieldProps {
    phoneNumber: string;
    canVerify: boolean;
    verificationState: VerificationState;
    onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSendVerification: () => void;
    onConfirmVerification: () => void;
    onVerificationCodeChange: (code: string) => void;
}

/** Phone input plus the OTP send/confirm flow; errors are shown inline (no alert). */
export function PhoneVerificationField({
    phoneNumber,
    canVerify,
    verificationState,
    onInputChange,
    onSendVerification,
    onConfirmVerification,
    onVerificationCodeChange,
}: PhoneVerificationFieldProps) {
    const { t } = useTranslation();
    const phoneId = useId();
    const codeId = useId();
    const errorId = useId();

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
                    aria-describedby={verificationState.error ? errorId : undefined}
                />
                {canVerify && !verificationState.isSent && (
                    <Button type="button" variant="secondary" onClick={onSendVerification} isLoading={verificationState.isLoading}>
                        {t('profile.verifyPhone')}
                    </Button>
                )}
                {canVerify && verificationState.isSent && (
                    <div className="flex gap-2">
                        <label htmlFor={codeId} className="sr-only">{t('profile.verificationCode')}</label>
                        <input
                            id={codeId}
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            value={verificationState.code}
                            onChange={(e) => onVerificationCodeChange(e.target.value)}
                            placeholder={t('profile.codePlaceholder')}
                            className={`${ui.input} w-32`}
                        />
                        <Button type="button" variant="success" onClick={onConfirmVerification} isLoading={verificationState.isLoading}>
                            {t('common.confirm')}
                        </Button>
                    </div>
                )}
            </div>
            {verificationState.error && (
                <p id={errorId} role="alert" className="mt-2 text-sm text-red-400">{verificationState.error}</p>
            )}
        </div>
    );
}
