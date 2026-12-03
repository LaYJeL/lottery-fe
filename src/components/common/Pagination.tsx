import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PageMeta } from '../../types/common';
import { focusRing } from '../../styles/classes';

interface PaginationProps {
    page: PageMeta;
    onPageChange: (page: number) => void;
    disabled?: boolean;
}

const buttonClass = `inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`;

/** Prev/next pager for Spring `Page` responses (0-based `number`). Hidden for a single page. */
export function Pagination({ page, onPageChange, disabled = false }: PaginationProps) {
    const { t } = useTranslation();
    if (page.totalPages <= 1) return null;

    const isFirst = page.number <= 0;
    const isLast = page.number >= page.totalPages - 1;

    return (
        <nav aria-label={t('common.pagination')} className="mt-4 flex items-center justify-center gap-3">
            <button
                type="button"
                className={buttonClass}
                onClick={() => onPageChange(page.number - 1)}
                disabled={disabled || isFirst}
                aria-label={t('common.previous')}
            >
                <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <span className="min-w-28 text-center text-sm text-slate-400" aria-live="polite">
                {t('common.pageOf', { page: page.number + 1, total: page.totalPages })}
            </span>
            <button
                type="button"
                className={buttonClass}
                onClick={() => onPageChange(page.number + 1)}
                disabled={disabled || isLast}
                aria-label={t('common.next')}
            >
                <ChevronRight size={18} aria-hidden="true" />
            </button>
        </nav>
    );
}
