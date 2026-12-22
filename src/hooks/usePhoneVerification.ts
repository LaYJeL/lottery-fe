import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { userService } from '../api/userService';
import { getApiErrorMessage } from '../utils/apiErrorMessage';

export interface PhoneVerificationState {
    /** Time (ms) of the last SMS; null while no code is expected. */
    sentAt: number | null;
    code: string;
    pending: 'send' | 'confirm' | null;
    error: string;
}

export interface UsePhoneVerificationReturn {
    state: PhoneVerificationState;
    send: () => Promise<void>;
    confirm: () => Promise<void>;
    changeCode: (code: string) => void;
    reset: () => void;
}

const INITIAL: PhoneVerificationState = { sentAt: null, code: '', pending: null, error: '' };

/** SMS code flow for the saved phone number: send (or resend), type the code, confirm. */
export function usePhoneVerification(onVerified: () => Promise<void>): UsePhoneVerificationReturn {
    const { t } = useTranslation();
    const [state, setState] = useState(INITIAL);

    const send = async () => {
        setState(prev => ({ ...prev, pending: 'send', error: '' }));
        try {
            await userService.sendPhoneVerification();
            setState({ ...INITIAL, sentAt: Date.now() });
        } catch (err) {
            setState(prev => ({ ...prev, pending: null, error: getApiErrorMessage(err, t) }));
        }
    };

    const confirm = async () => {
        setState(prev => ({ ...prev, pending: 'confirm', error: '' }));
        try {
            await userService.confirmPhoneVerification(state.code);
            await onVerified();
            setState(INITIAL);
        } catch (err) {
            setState(prev => ({ ...prev, pending: null, error: getApiErrorMessage(err, t) }));
        }
    };

    const changeCode = useCallback((code: string) => setState(prev => ({ ...prev, code: code.replace(/\D/g, '') })), []);
    const reset = useCallback(() => setState(INITIAL), []);

    return { state, send, confirm, changeCode, reset };
}
