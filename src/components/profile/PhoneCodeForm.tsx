import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/Button';
import { useSecondsUntil } from '../../hooks/useSecondsUntil';
import type { PhoneVerificationState } from '../../hooks/usePhoneVerification';
import { ui } from '../../styles/classes';

/** The server allows only a few SMS per hour, so a second one waits until the first had time to arrive. */
const RESEND_DELAY_MS = 60_000;
const CODE_LENGTH = 6;

interface PhoneCodeFormProps {
    phoneNumber: string;
    sentAt: number;
    state: PhoneVerificationState;
    errorId: string;
    onSend: () => void;
    onConfirm: () => void;
    onCodeChange: (code: string) => void;
}

/** Entry of the SMS code. It sits inside the profile form, so Enter must confirm the code and not save the profile. */
export function PhoneCodeForm({ phoneNumber, sentAt, state, errorId, onSend, onConfirm, onCodeChange }: PhoneCodeFormProps) {
    const { t } = useTranslation();
    const codeId = useId();
    const canConfirm = state.code.length === CODE_LENGTH && state.pending === null;

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        if (canConfirm) onConfirm();
    };

    return (
        <div className={`mt-3 ${ui.appear}`}>
            <p role="status" className="text-sm text-slate-300">{t('profile.codeSent', { phone: phoneNumber })}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
                <label htmlFor={codeId} className="sr-only">{t('profile.verificationCode')}</label>
                <div className="w-32">
                    <input
                        id={codeId}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        autoFocus
                        maxLength={CODE_LENGTH}
                        value={state.code}
                        onChange={(e) => onCodeChange(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={t('profile.codePlaceholder')}
                        aria-invalid={!!state.error}
                        aria-describedby={state.error ? errorId : undefined}
                        className={`${ui.input} tabular-nums`}
                    />
                </div>
                <Button type="button" variant="success" onClick={onConfirm} disabled={!canConfirm} isLoading={state.pending === 'confirm'}>
                    {t('common.confirm')}
                </Button>
            </div>
            <ResendButton key={sentAt} sentAt={sentAt} isSending={state.pending === 'send'} disabled={state.pending !== null} onSend={onSend} />
        </div>
    );
}

interface ResendButtonProps {
    sentAt: number;
    isSending: boolean;
    disabled: boolean;
    onSend: () => void;
}

function ResendButton({ sentAt, isSending, disabled, onSend }: ResendButtonProps) {
    const { t } = useTranslation();
    const seconds = useSecondsUntil(sentAt + RESEND_DELAY_MS);
    return (
        <Button
            type="button" variant="ghost" size="sm" className="-ml-3 mt-1 tabular-nums"
            onClick={onSend} disabled={disabled || seconds > 0} isLoading={isSending}
        >
            {seconds > 0 ? t('profile.resendCodeIn', { seconds }) : t('profile.resendCode')}
        </Button>
    );
}
