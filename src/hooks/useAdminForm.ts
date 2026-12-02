import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { FieldErrors } from '../utils/formValidation';

type KeysOfType<V, T> = { [K in keyof V]: V[K] extends T ? K : never }[keyof V];

export interface UseAdminFormReturn<V> {
    values: V;
    /** Setter for string fields; clears that field's error. Stable across renders. */
    setText: (name: KeysOfType<V, string>, value: string) => void;
    /** Setter for boolean fields. Stable across renders. */
    setFlag: (name: KeysOfType<V, boolean>, checked: boolean) => void;
    /** Runs `validate`, stores the errors and returns true when there are none. */
    validateAll: () => boolean;
    /** Translated error for a field, or null. */
    errorText: (name: keyof V) => string | null;
}

/** Controlled form state with on-submit validation for the admin dialogs. */
export function useAdminForm<V extends object>(initial: () => V, validate: (values: V) => FieldErrors<V>): UseAdminFormReturn<V> {
    const { t } = useTranslation();
    const [values, setValues] = useState<V>(initial);
    const [errors, setErrors] = useState<FieldErrors<V>>({});

    const clearError = useCallback((name: keyof V) => {
        setErrors(prev => {
            if (!prev[name]) return prev;
            const next = { ...prev };
            delete next[name];
            return next;
        });
    }, []);

    const setText = useCallback((name: KeysOfType<V, string>, value: string) => {
        setValues(prev => ({ ...prev, [name]: value }));
        clearError(name);
    }, [clearError]);

    const setFlag = useCallback((name: KeysOfType<V, boolean>, checked: boolean) => {
        setValues(prev => ({ ...prev, [name]: checked }));
    }, []);

    const validateAll = useCallback(() => {
        const next = validate(values);
        setErrors(next);
        return Object.keys(next).length === 0;
    }, [validate, values]);

    const errorText = useCallback((name: keyof V) => {
        const error = errors[name];
        return error ? t(error.key, error.values) : null;
    }, [errors, t]);

    return { values, setText, setFlag, validateAll, errorText };
}
