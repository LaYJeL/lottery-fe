import { useTranslation } from 'react-i18next';
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import type { Toast as ToastType } from '../../hooks/useToast';
import { focusRing } from '../../styles/classes';

interface ToastContainerProps {
    toasts: ToastType[];
    onRemove: (id: string) => void;
}

const ICONS = {
    success: { icon: CheckCircle2, tone: 'text-green-300' },
    error: { icon: AlertCircle, tone: 'text-red-300' },
    warning: { icon: AlertTriangle, tone: 'text-yellow-300' },
    info: { icon: Info, tone: 'text-indigo-300' },
};

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
    const { t } = useTranslation();
    if (toasts.length === 0) return null;

    return (
        <div className="fixed inset-x-4 top-20 z-[9999] flex flex-col gap-3 sm:left-auto sm:right-6 sm:w-96">
            {toasts.map(toast => {
                const { icon: Icon, tone } = ICONS[toast.type];
                return (
                    <div
                        key={toast.id}
                        role="alert"
                        aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
                        className="flex items-start gap-3 rounded-2xl bg-slate-800 p-4 text-white shadow-2xl shadow-black/50 ring-1 ring-inset ring-white/10 motion-safe:animate-toast-in"
                    >
                        <Icon size={20} className={`mt-0.5 shrink-0 ${tone}`} aria-hidden="true" />
                        <span className="flex-1 text-sm leading-relaxed">{toast.message}</span>
                        <button
                            type="button"
                            onClick={() => onRemove(toast.id)}
                            className={`rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white ${focusRing}`}
                            aria-label={t('common.close')}
                        >
                            <X size={16} aria-hidden="true" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
