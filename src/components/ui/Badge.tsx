import type { HTMLAttributes } from 'react';

export type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'default';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
    size?: 'sm' | 'md';
    icon?: React.ReactNode;
}

const VARIANTS: Record<BadgeVariant, string> = {
    success: 'bg-green-500/15 text-green-300',
    warning: 'bg-yellow-500/15 text-yellow-300',
    error: 'bg-red-500/15 text-red-300',
    info: 'bg-indigo-500/20 text-indigo-200',
    default: 'bg-white/10 text-slate-300',
};

const SIZES = { sm: 'px-2 py-0.5 text-xs', md: 'px-3 py-1 text-sm' } as const;

export function Badge({ variant = 'default', size = 'md', icon, children, className = '', ...props }: BadgeProps) {
    return (
        <span className={`inline-flex items-center gap-1 rounded-full font-medium ${VARIANTS[variant]} ${SIZES[size]} ${className}`} {...props}>
            {icon}
            {children}
        </span>
    );
}
