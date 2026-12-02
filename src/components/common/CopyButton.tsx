import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Copy } from 'lucide-react';
import { focusRing } from '../../styles/classes';

interface CopyButtonProps {
    value: string;
    /** Accessible name, e.g. "Copy voucher code". */
    label: string;
    onError?: () => void;
}

const COPIED_FEEDBACK_MS = 2000;

/** Copies `value` to the clipboard and shows a short "Copied" confirmation. */
export function CopyButton({ value, label, onError }: CopyButtonProps) {
    const { t } = useTranslation();
    const [copied, setCopied] = useState(false);
    const timerRef = useRef<number | null>(null);

    useEffect(() => () => {
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    }, []);

    const handleCopy = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            if (timerRef.current !== null) window.clearTimeout(timerRef.current);
            timerRef.current = window.setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
        } catch {
            onError?.();
        }
    }, [value, onError]);

    return (
        <button
            type="button"
            onClick={handleCopy}
            aria-label={label}
            className={`inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 ${focusRing}`}
        >
            {copied ? <Check size={14} className="text-green-400" aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            <span aria-live="polite">{copied ? t('common.copied') : t('common.copy')}</span>
        </button>
    );
}
