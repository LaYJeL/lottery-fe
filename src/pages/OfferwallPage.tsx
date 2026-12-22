import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ClipboardList } from 'lucide-react';
import { offerwallService } from '../api/offerwallService';
import { useApiQuery } from '../hooks/useApiQuery';
import { OfferwallFrame } from '../components/offerwall/OfferwallFrame';
import { BonusNote } from '../components/gamification/BonusNote';
import { Note } from '../components/common/Note';
import { PageHeader } from '../components/common/PageHeader';
import { SegmentedControl } from '../components/common/SegmentedControl';
import { SkeletonBlock } from '../components/common/Skeletons';
import { EmptyState, ErrorState } from '../components/common/StateMessages';
import { getApiErrorMessage, hasErrorCode } from '../utils/apiErrorMessage';
import { isHttpsUrl } from '../utils/safeUrl';
import { ui } from '../styles/classes';

/** Iframe URL of one provider, or null when it is not usable. */
async function loadOfferwallUrl(provider: string): Promise<string | null> {
    const { url } = await offerwallService.getOfferwallUrl(provider);
    return isHttpsUrl(url) ? url : null;
}

export default function OfferwallPage() {
    const { t } = useTranslation();
    const [selected, setSelected] = useState<string | null>(null);
    const providers = useApiQuery(offerwallService.getProviders, 'offerwall-providers');
    const provider = selected ?? providers.data?.[0]?.provider ?? null;
    // Per-user URL: kept in component state only, never cached across users.
    const frame = useApiQuery(() => loadOfferwallUrl(provider ?? ''), `offerwall:${provider}`, provider !== null);

    const renderContent = () => {
        if (providers.isLoading || frame.isLoading) return <SkeletonBlock className="h-[80vh] w-full rounded-xl" />;
        const failed = providers.error ? providers : frame;
        if (failed.error && !hasErrorCode(failed.error, 'OFFERWALL_UNAVAILABLE')) {
            return <ErrorState message={getApiErrorMessage(failed.error, t)} onRetry={failed.reload} />;
        }
        if (!frame.data) return <EmptyState message={t('offerwall.unavailable')} icon={<ClipboardList size={32} />} />;
        return <OfferwallFrame key={frame.data} url={frame.data} />;
    };

    return (
        <div className={ui.page}>
            <PageHeader title={t('offerwall.title')} subtitle={t('offerwall.subtitle')} />
            <Note>
                <p>{t('offerwall.pendingInfo')}</p>
                <p className="text-slate-400">{t('points.noCashValue')}</p>
            </Note>
            <BonusNote />
            {provider && providers.data && providers.data.length > 1 && (
                <SegmentedControl
                    label={t('offerwall.providersLabel')}
                    items={providers.data.map(({ provider: key, name }) => ({ key, label: name }))}
                    active={provider}
                    onChange={setSelected}
                />
            )}
            {renderContent()}
        </div>
    );
}
