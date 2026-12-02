import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDateTime, formatMoney, formatPoints, formatSignedPoints } from '../utils/format';

export interface Formatters {
    points: (n: number) => string;
    signedPoints: (n: number) => string;
    dateTime: (iso: string) => string;
    money: (value: number, currency: string) => string;
}

/** Formatters bound to the current `i18n.resolvedLanguage`. */
export function useFormatters(): Formatters {
    const { i18n } = useTranslation();
    const lang = i18n.resolvedLanguage;
    return useMemo(() => ({
        points: (n: number) => formatPoints(n, lang),
        signedPoints: (n: number) => formatSignedPoints(n, lang),
        dateTime: (iso: string) => formatDateTime(iso, lang),
        money: (value: number, currency: string) => formatMoney(value, currency, lang),
    }), [lang]);
}
