/**
 * Locale-aware formatting (spec 11.1). `lang` is `i18n.resolvedLanguage`
 * (never `i18n.language`, which can be a region tag such as `en-US`).
 */
const INTL_LOCALES: Record<string, string> = {
    en: 'en-US',
    ru: 'ru-RU',
    ua: 'uk-UA',
};

const DEFAULT_INTL_LOCALE = 'en-US';

export function toIntlLocale(lang: string | undefined): string {
    return (lang && INTL_LOCALES[lang]) || DEFAULT_INTL_LOCALE;
}

/** Integer points, e.g. `5,600`. */
export function formatPoints(n: number, lang?: string): string {
    return new Intl.NumberFormat(toIntlLocale(lang)).format(n);
}

/** Points with an explicit sign for non-zero values, e.g. `+700` / `-700`. */
export function formatSignedPoints(n: number, lang?: string): string {
    return new Intl.NumberFormat(toIntlLocale(lang), { signDisplay: 'exceptZero' }).format(n);
}

/** ISO-8601 instant in the browser's time zone; unparsable input is returned unchanged. */
export function formatDateTime(iso: string, lang?: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }
    return new Intl.DateTimeFormat(toIntlLocale(lang), { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

/** Calendar date, e.g. `May 1, 1990`; a date without a time (`1990-05-01`) is not shifted by the time zone. */
export function formatDate(iso: string, lang?: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }
    const timeZone = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? 'UTC' : undefined;
    return new Intl.DateTimeFormat(toIntlLocale(lang), { dateStyle: 'long', timeZone }).format(date);
}

/** Face value in its own currency, e.g. `₴500.00`; unknown currency codes fall back to `500 XYZ`. */
export function formatMoney(value: number, currency: string, lang?: string): string {
    try {
        return new Intl.NumberFormat(toIntlLocale(lang), { style: 'currency', currency }).format(value);
    } catch {
        return `${value} ${currency}`;
    }
}

/** Fraction as a percentage with at most one decimal, e.g. `0.0218` → `2.2%`. */
export function formatPercent(fraction: number, lang?: string): string {
    return new Intl.NumberFormat(toIntlLocale(lang), { style: 'percent', maximumFractionDigits: 1 }).format(fraction);
}

/** Plain decimal with up to `maxFractionDigits` digits, e.g. an implied points-per-unit rate `26`. */
export function formatDecimal(value: number, lang?: string, maxFractionDigits = 2): string {
    return new Intl.NumberFormat(toIntlLocale(lang), { maximumFractionDigits: maxFractionDigits }).format(value);
}
