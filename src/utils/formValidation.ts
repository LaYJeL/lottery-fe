// Small, dependency-free helpers for the admin forms. Validators return a `FieldError`
// (an i18n key under `admin.validation` plus interpolation values) or undefined when valid.

export interface FieldError {
    key: string;
    values?: Record<string, string | number>;
}

export type FieldErrors<V> = Partial<Record<keyof V, FieldError>>;

const err = (name: string, values?: FieldError['values']): FieldError => ({ key: `admin.validation.${name}`, values });

/** Trimmed value or null when blank (optional request fields are sent as null). */
export const blankToNull = (value: string): string | null => (value.trim() === '' ? null : value.trim());

/** Finite decimal number, or null for blank / non-numeric input. */
export function parseDecimal(value: string): number | null {
    const trimmed = value.trim();
    if (trimmed === '') return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
}

/** Whole number, or null for blank / fractional / non-numeric input. */
export function parseInteger(value: string): number | null {
    const trimmed = value.trim();
    return /^-?\d+$/.test(trimmed) ? Number(trimmed) : null;
}

/** Splits a comma- or newline-separated list, trimming entries and dropping empty ones. */
export function splitList(value: string): string[] {
    return value.split(/[,\n]/).map(part => part.trim()).filter(part => part !== '');
}

export function requiredText(value: string, max: number): FieldError | undefined {
    if (value.trim() === '') return err('required');
    if (value.trim().length > max) return err('maxLength', { max });
    return undefined;
}

export function optionalText(value: string, max: number): FieldError | undefined {
    return value.trim().length > max ? err('maxLength', { max }) : undefined;
}

export function matches(value: string, pattern: RegExp, errorName: string): FieldError | undefined {
    if (value.trim() === '') return err('required');
    return pattern.test(value.trim()) ? undefined : err(errorName);
}

/** Absolute `https://` URL (optional when `required` is false). */
export function httpsUrl(value: string, max: number, required: boolean): FieldError | undefined {
    const trimmed = value.trim();
    if (trimmed === '') return required ? err('required') : undefined;
    if (trimmed.length > max) return err('maxLength', { max });
    try {
        return new URL(trimmed).protocol === 'https:' ? undefined : err('httpsUrl');
    } catch {
        return err('httpsUrl');
    }
}

/** Integer within [min, max] (max optional). */
export function integerInRange(value: string, min: number, max?: number): FieldError | undefined {
    if (value.trim() === '') return err('required');
    const n = parseInteger(value);
    if (n === null) return err('integer');
    if (n < min || (max !== undefined && n > max)) {
        return max === undefined ? err('minValue', { min }) : err('range', { min, max });
    }
    return undefined;
}

/** Any whole number (e.g. a sort order). */
export function integer(value: string): FieldError | undefined {
    if (value.trim() === '') return err('required');
    return parseInteger(value) === null ? err('integer') : undefined;
}

/** Decimal strictly greater than zero. */
export function positiveDecimal(value: string): FieldError | undefined {
    if (value.trim() === '') return err('required');
    const n = parseDecimal(value);
    return n !== null && n > 0 ? undefined : err('positive');
}

export const COUNTRY_CODE = /^[A-Z]{2}$/;
export const CURRENCY_CODE = /^[A-Z]{3}$/;

/** Comma-separated ISO-3166 alpha-2 codes; empty means "all countries". */
export function countryCodes(value: string): FieldError | undefined {
    return splitList(value).every(code => COUNTRY_CODE.test(code)) ? undefined : err('countryCodes');
}

/** Drops undefined entries so `Object.keys(errors).length === 0` means valid. */
export function compactErrors<V>(errors: FieldErrors<V>): FieldErrors<V> {
    return Object.fromEntries(Object.entries(errors).filter(([, value]) => value !== undefined)) as FieldErrors<V>;
}
