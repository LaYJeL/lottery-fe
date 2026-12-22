import { useTranslation } from 'react-i18next';
import { ClipboardList } from 'lucide-react';
import { offerwallService } from '../api/offerwallService';
import { useApiQuery } from '../hooks/useApiQuery';
import { OfferwallFrame } from '../components/offerwall/OfferwallFrame';
import { BonusNote } from '../components/gamification/BonusNote';
import { Note } from '../components/common/Note';
import { PageHeader } from '../components/common/PageHeader';
import { SkeletonBlock } from '../components/common/Skeletons';
import { EmptyState, ErrorState } from '../components/common/StateMessages';
import { getApiErrorMessage, hasErrorCode } from '../utils/apiErrorMessage';
import { isHttpsUrl } from '../utils/safeUrl';
import { ui } from '../styles/classes';

/** Resolves the iframe URL of the first enabled provider (P0: bitlabs), or null when none is usable. */
async function loadOfferwallUrl(): Promise<string | null> {
    const providers = await offerwallService.getProviders();
    if (providers.length === 0) return null;
    const { url } = await offerwallService.getOfferwallUrl(providers[0].provider);
    return isHttpsUrl(url) ? url : null;
}

export default function OfferwallPage() {
    const { t } = useTranslation();
    // Per-user URL: kept in component state only, never cached across users.
    const { data: url, error, isLoading, reload } = useApiQuery(loadOfferwallUrl, 'offerwall');

    const renderContent = () => {
        if (isLoading) return <SkeletonBlock className="h-[80vh] w-full rounded-xl" />;
        if (error && !hasErrorCode(error, 'OFFERWALL_UNAVAILABLE')) {
            return <ErrorState message={getApiErrorMessage(error, t)} onRetry={reload} />;
        }
        if (!url) return <EmptyState message={t('offerwall.unavailable')} icon={<ClipboardList size={32} />} />;
        return <OfferwallFrame url={url} />;
    };

    return (
        <div className={ui.page}>
            <PageHeader title={t('offerwall.title')} subtitle={t('offerwall.subtitle')} />
            <Note>
                <p>{t('offerwall.pendingInfo')}</p>
                <p className="text-slate-400">{t('points.noCashValue')}</p>
            </Note>
            <BonusNote />
            {renderContent()}
        </div>
    );
}
