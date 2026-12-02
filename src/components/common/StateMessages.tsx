import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { focusRing } from '../../styles/classes';

interface ErrorStateProps {
    message: string;
    onRetry?: () => void;
}

/** Inline error block with an optional retry action. */
export function ErrorState({ message, onRetry }: ErrorStateProps) {
    const { t } = useTranslation();
    return (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-200 sm:flex-row sm:items-center">
            <AlertCircle size={20} className="shrink-0 text-red-400" aria-hidden="true" />
            <p className="flex-1 text-sm">{message}</p>
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className={`inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/15 ${focusRing}`}
                >
                    <RefreshCw size={14} aria-hidden="true" />
                    {t('common.retry')}
                </button>
            )}
        </div>
    );
}

interface EmptyStateProps {
    message: string;
    icon?: ReactNode;
    children?: ReactNode;
}

export function EmptyState({ message, icon, children }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/10 px-6 py-10 text-center">
            <div className="text-slate-500" aria-hidden="true">{icon ?? <Inbox size={32} />}</div>
            <p className="text-slate-400">{message}</p>
            {children}
        </div>
    );
}
