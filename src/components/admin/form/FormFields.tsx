import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { ui } from '../../../styles/classes';

// Labelled, accessible form controls for the admin forms. Each control reports `(name, value)` so a
// form can pass one memoised setter to every field instead of an inline arrow per field.

interface FieldBaseProps<N extends string> {
    name: N;
    label: string;
    /** Translated validation message; marks the control invalid. */
    error?: string | null;
    /** Helper text shown under the control. */
    hint?: ReactNode;
}

interface FieldShellProps {
    id: string;
    label: string;
    error?: string | null;
    hint?: ReactNode;
    children: ReactNode;
}

const errorId = (id: string) => `${id}-error`;
const hintId = (id: string) => `${id}-hint`;

function describedBy(id: string, error?: string | null, hint?: ReactNode): string | undefined {
    const ids = [error ? errorId(id) : null, hint ? hintId(id) : null].filter(Boolean);
    return ids.length > 0 ? ids.join(' ') : undefined;
}

function FieldShell({ id, label, error, hint, children }: FieldShellProps) {
    return (
        <div>
            <label htmlFor={id} className={ui.label}>{label}</label>
            {children}
            {hint && <p id={hintId(id)} className="mt-1 text-xs text-slate-400">{hint}</p>}
            {error && <p id={errorId(id)} role="alert" className="mt-1 text-sm text-red-300">{error}</p>}
        </div>
    );
}

const invalidClass = (error?: string | null) => (error ? 'border-red-400/70' : '');

type TextFieldProps<N extends string> = FieldBaseProps<N>
    & Omit<InputHTMLAttributes<HTMLInputElement>, 'name' | 'value' | 'onChange' | 'id'>
    & { value: string; onValueChange: (name: N, value: string) => void };

export function TextField<N extends string>({ name, label, error, hint, value, onValueChange, className, ...inputProps }: TextFieldProps<N>) {
    const id = useId();
    return (
        <FieldShell id={id} label={label} error={error} hint={hint}>
            <input
                {...inputProps}
                id={id}
                name={name}
                value={value}
                onChange={e => onValueChange(name, e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(id, error, hint)}
                className={`${ui.input} ${invalidClass(error)} ${className ?? ''}`}
            />
        </FieldShell>
    );
}

type TextAreaFieldProps<N extends string> = FieldBaseProps<N>
    & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'name' | 'value' | 'onChange' | 'id'>
    & { value: string; onValueChange: (name: N, value: string) => void };

export function TextAreaField<N extends string>({ name, label, error, hint, value, onValueChange, rows = 3, className, ...areaProps }: TextAreaFieldProps<N>) {
    const id = useId();
    return (
        <FieldShell id={id} label={label} error={error} hint={hint}>
            <textarea
                {...areaProps}
                id={id}
                name={name}
                rows={rows}
                value={value}
                onChange={e => onValueChange(name, e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(id, error, hint)}
                className={`${ui.input} ${invalidClass(error)} resize-y ${className ?? ''}`}
            />
        </FieldShell>
    );
}

export interface SelectFieldOption {
    value: string;
    label: string;
}

type SelectFieldProps<N extends string> = FieldBaseProps<N> & {
    value: string;
    options: SelectFieldOption[];
    onValueChange: (name: N, value: string) => void;
    disabled?: boolean;
};

export function SelectField<N extends string>({ name, label, error, hint, value, options, onValueChange, disabled }: SelectFieldProps<N>) {
    const id = useId();
    return (
        <FieldShell id={id} label={label} error={error} hint={hint}>
            <select
                id={id}
                name={name}
                value={value}
                disabled={disabled}
                onChange={e => onValueChange(name, e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy(id, error, hint)}
                className={`${ui.input} ${invalidClass(error)} cursor-pointer [&>option]:bg-slate-800`}
            >
                {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
        </FieldShell>
    );
}

interface CheckboxFieldProps<N extends string> {
    name: N;
    label: string;
    checked: boolean;
    onCheckedChange: (name: N, checked: boolean) => void;
}

export function CheckboxField<N extends string>({ name, label, checked, onCheckedChange }: CheckboxFieldProps<N>) {
    const id = useId();
    return (
        <div className="flex items-center gap-3">
            <input
                id={id}
                type="checkbox"
                name={name}
                checked={checked}
                onChange={e => onCheckedChange(name, e.target.checked)}
                className="h-5 w-5 cursor-pointer rounded border-white/20 bg-white/5 accent-indigo-500"
            />
            <label htmlFor={id} className="cursor-pointer text-sm text-slate-200">{label}</label>
        </div>
    );
}
