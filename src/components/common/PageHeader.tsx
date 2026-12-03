import type { ReactNode } from 'react';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
    return (
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
                {/* Focus target (utils/focus) when the focused control disappears, e.g. a dialog opener removed by a list refresh. */}
                <h1 tabIndex={-1} data-focus-fallback="" className="text-2xl font-bold tracking-tight text-white focus:outline-none sm:text-3xl">{title}</h1>
                {subtitle && <p className="mt-1 text-slate-400">{subtitle}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </header>
    );
}
