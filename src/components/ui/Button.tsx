import type { ButtonHTMLAttributes } from 'react';
import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { focusRing } from '../../styles/classes';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    isLoading?: boolean;
    fullWidth?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const BASE = [
    'inline-flex items-center justify-center gap-2 font-semibold transition-[background-color,transform,opacity]',
    'duration-150 ease-out-expo disabled:cursor-not-allowed disabled:opacity-60 motion-safe:enabled:active:scale-[0.97]',
    focusRing,
].join(' ');

const VARIANTS: Record<ButtonVariant, string> = {
    primary: 'bg-indigo-600 text-white enabled:hover:bg-indigo-500',
    secondary: 'bg-white/10 text-white enabled:hover:bg-white/15',
    danger: 'bg-red-600 text-white enabled:hover:bg-red-700',
    ghost: 'bg-transparent text-slate-300 enabled:hover:bg-white/10 enabled:hover:text-white',
    success: 'bg-green-700 text-white enabled:hover:bg-green-800',
};

const SIZES: Record<ButtonSize, string> = {
    sm: 'rounded-lg px-3 py-1.5 text-sm',
    md: 'rounded-xl px-4 py-2.5 text-base',
    lg: 'rounded-xl px-6 py-3.5 text-lg',
};

const SPINNER_SIZES: Record<ButtonSize, number> = { sm: 14, md: 16, lg: 20 };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
    variant = 'primary',
    size = 'md',
    isLoading = false,
    fullWidth = false,
    leftIcon,
    rightIcon,
    disabled,
    children,
    className = '',
    ...props
}, ref) => (
    <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
        {...props}
    >
        {isLoading ? <Loader2 size={SPINNER_SIZES[size]} className="animate-spin" aria-hidden="true" /> : leftIcon}
        {children}
        {!isLoading && rightIcon}
    </button>
));

Button.displayName = 'Button';
