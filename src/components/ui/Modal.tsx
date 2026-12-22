import { useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { focusPageFallback } from '../../utils/focus';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    size?: ModalSize;
    showCloseButton?: boolean;
    /** Blocks every way of closing (Escape, backdrop, X) and disables the X, e.g. while a request is in flight. */
    closeDisabled?: boolean;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
    sm: 'sm:max-w-sm',
    md: 'sm:max-w-md',
    lg: 'sm:max-w-lg',
    xl: 'sm:max-w-2xl',
};

const FOCUSABLE_SELECTOR = [
    'a[href]', 'area[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])', 'textarea:not([disabled])', 'iframe', '[contenteditable="true"]',
    '[tabindex]:not([tabindex="-1"])',
].join(',');

function getFocusable(container: HTMLElement): HTMLElement[] {
    return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
        .filter(el => !el.hasAttribute('inert') && el.getAttribute('aria-hidden') !== 'true');
}

/** Open modals, innermost last: only the top one handles Escape/Tab. */
const modalStack: symbol[] = [];
/** Body overflow before the first modal opened; restored when the last one closes, whatever the closing order. */
let overflowBeforeStack = '';

/**
 * Accessible dialog (spec 11.1): focus moves inside on open, Tab/Shift+Tab are
 * trapped, Escape closes (unless `closeDisabled`), focus returns to the opener
 * on close, and the title is linked through a per-instance `aria-labelledby` id.
 * Mobile-first: bottom sheet on small screens, centred card from `sm` up.
 */
export function Modal({
    isOpen,
    onClose,
    title,
    children,
    size = 'md',
    showCloseButton = true,
    closeDisabled = false,
}: ModalProps) {
    const { t } = useTranslation();
    const titleId = useId();
    const dialogRef = useRef<HTMLDivElement>(null);
    const onCloseRef = useRef(onClose);
    const closeDisabledRef = useRef(closeDisabled);

    useEffect(() => {
        onCloseRef.current = onClose;
        closeDisabledRef.current = closeDisabled;
    }, [onClose, closeDisabled]);

    useEffect(() => {
        if (!isOpen) return;
        const dialog = dialogRef.current;
        if (!dialog) return;

        const token = Symbol('modal');
        if (modalStack.length === 0) overflowBeforeStack = document.body.style.overflow;
        modalStack.push(token);
        const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        (getFocusable(dialog)[0] ?? dialog).focus();
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event: KeyboardEvent) => {
            if (modalStack[modalStack.length - 1] !== token) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                if (!closeDisabledRef.current) onCloseRef.current();
                return;
            }
            if (event.key !== 'Tab') return;
            const items = getFocusable(dialog);
            if (items.length === 0) {
                event.preventDefault();
                dialog.focus();
                return;
            }
            const first = items[0];
            const last = items[items.length - 1];
            const active = document.activeElement;
            const outside = !dialog.contains(active);
            if (event.shiftKey && (active === first || active === dialog || outside)) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (active === last || outside)) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            const index = modalStack.indexOf(token);
            if (index !== -1) modalStack.splice(index, 1);
            if (modalStack.length === 0) document.body.style.overflow = overflowBeforeStack;
            // The opener can be gone (e.g. a row button removed meanwhile): fall back to the page heading.
            if (opener && opener.isConnected) opener.focus();
            else focusPageFallback();
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-[#0b0718]/80 p-0 backdrop-blur-sm sm:items-center sm:p-4 motion-safe:animate-fade-in"
            onClick={(e) => {
                if (e.target === e.currentTarget && !closeDisabled) onClose();
            }}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? titleId : undefined}
                tabIndex={-1}
                className={`max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-slate-800 p-6 text-white shadow-2xl shadow-black/50 ring-1 ring-inset ring-white/10 focus:outline-none sm:rounded-2xl motion-safe:animate-scale-in ${SIZE_CLASSES[size]}`}
            >
                {(title || showCloseButton) && (
                    <div className="mb-5 flex items-start justify-between gap-4">
                        {title && (
                            <h2 id={titleId} className="text-xl font-semibold leading-tight">
                                {title}
                            </h2>
                        )}
                        {showCloseButton && (
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={closeDisabled}
                                aria-label={t('common.close')}
                                className="ml-auto rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-indigo-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-slate-400"
                            >
                                <X size={22} aria-hidden="true" />
                            </button>
                        )}
                    </div>
                )}
                {children}
            </div>
        </div>
    );
}
