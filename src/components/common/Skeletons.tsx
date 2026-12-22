import { useTranslation } from 'react-i18next';
import { ui } from '../../styles/classes';

const block = 'rounded-lg bg-white/10 motion-safe:animate-pulse';

interface SkeletonProps {
    count?: number;
}

/** Card grid placeholder (reduced-motion safe). */
export function SkeletonGrid({ count = 6 }: SkeletonProps) {
    const { t } = useTranslation();
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            <span className="sr-only">{t('common.loading')}</span>
            {Array.from({ length: count }, (_, i) => (
                <div key={i} className={`${ui.surface} p-5`} aria-hidden="true">
                    <div className={`${block} mb-4 aspect-video w-full`} />
                    <div className={`${block} mb-2 h-5 w-2/3`} />
                    <div className={`${block} mb-4 h-4 w-full`} />
                    <div className={`${block} h-10 w-full`} />
                </div>
            ))}
        </div>
    );
}

/** List placeholder (reduced-motion safe). */
export function SkeletonRows({ count = 5 }: SkeletonProps) {
    const { t } = useTranslation();
    return (
        <div className="flex flex-col gap-3" aria-busy="true">
            <span className="sr-only">{t('common.loading')}</span>
            {Array.from({ length: count }, (_, i) => (
                <div key={i} className="flex items-center gap-4 rounded-xl bg-white/5 p-4" aria-hidden="true">
                    <div className="flex-1">
                        <div className={`${block} mb-2 h-4 w-1/2`} />
                        <div className={`${block} h-3 w-1/3`} />
                    </div>
                    <div className={`${block} h-5 w-16`} />
                </div>
            ))}
        </div>
    );
}

/** Single block placeholder, e.g. for the offerwall iframe. */
export function SkeletonBlock({ className }: { className: string }) {
    const { t } = useTranslation();
    return (
        <div className={`${block} ${className}`} aria-busy="true">
            <span className="sr-only">{t('common.loading')}</span>
        </div>
    );
}
