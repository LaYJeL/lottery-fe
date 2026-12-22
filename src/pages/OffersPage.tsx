import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Info } from 'lucide-react';
import { offerService } from '../api/offerService';
import { useApiQuery } from '../hooks/useApiQuery';
import { useOfferClick } from '../hooks/useOfferClick';
import { useToast } from '../hooks/useToast';
import { OfferList } from '../components/offers/OfferList';
import { BonusNote } from '../components/gamification/BonusNote';
import { PageHeader } from '../components/common/PageHeader';
import { Pagination } from '../components/common/Pagination';
import { SkeletonGrid } from '../components/common/Skeletons';
import { EmptyState, ErrorState } from '../components/common/StateMessages';
import { Modal } from '../components/ui/Modal';
import { ToastContainer } from '../components/ui/Toast';
import { getApiErrorMessage } from '../utils/apiErrorMessage';
import { ui } from '../styles/classes';

const PAGE_SIZE = 20;

export default function OffersPage() {
    const { t } = useTranslation();
    const toast = useToast();
    const [page, setPage] = useState(0);
    const { data, error, isLoading, reload } = useApiQuery(() => offerService.listOffers(page, PAGE_SIZE), `offers:${page}`);
    const { pendingOfferId, blockedUrl, clearBlockedUrl, startOffer } = useOfferClick(toast.error);

    const renderContent = () => {
        if (error) return <ErrorState message={getApiErrorMessage(error, t)} onRetry={reload} />;
        if (!data) return <SkeletonGrid />;
        if (data.content.length === 0) return <EmptyState message={t('offers.empty')} />;
        return (
            <>
                <OfferList offers={data.content} pendingOfferId={pendingOfferId} onStart={startOffer} />
                <Pagination page={data.page} onPageChange={setPage} disabled={isLoading} />
            </>
        );
    };

    return (
        <div className={ui.page}>
            <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
            <PageHeader title={t('offers.title')} subtitle={t('offers.subtitle')} />
            <p className="mb-6 flex items-start gap-2 rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-3 text-sm text-indigo-100">
                <Info size={18} className="mt-0.5 shrink-0 text-indigo-300" aria-hidden="true" />
                <span>{t('offers.pendingInfo')} {t('points.noCashValue')}</span>
            </p>
            <BonusNote />
            {renderContent()}
            <Modal isOpen={blockedUrl !== null} onClose={clearBlockedUrl} title={t('offers.openLink')} size="sm">
                <p className="mb-5 text-slate-300">{t('offers.popupBlocked')}</p>
                {blockedUrl && (
                    <a href={blockedUrl} target="_blank" rel="noopener noreferrer" className={`${ui.primaryLink} w-full`} onClick={clearBlockedUrl}>
                        {t('offers.openLink')}
                        <ExternalLink size={16} aria-hidden="true" />
                    </a>
                )}
            </Modal>
        </div>
    );
}
