import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { pointsService } from '../../api/pointsService';
import { useApiQuery } from '../../hooks/useApiQuery';
import type { PagedResponse } from '../../types/common';
import { ConversionList } from './ConversionList';
import { LedgerHistory } from './LedgerHistory';
import { Pagination } from '../common/Pagination';
import { SlidingMarker } from '../common/SlidingMarker';
import { SkeletonRows } from '../common/Skeletons';
import { EmptyState, ErrorState } from '../common/StateMessages';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';
import { focusRing, ui } from '../../styles/classes';

type Tab = 'activity' | 'history';

const PAGE_SIZE = 20;

const tabClass = (active: boolean) => `relative rounded-lg px-4 py-2 text-sm font-medium transition-colors ${focusRing} ${
    active ? 'text-white' : 'text-slate-300 hover:text-white'
}`;

/** Activity (conversions) and History (ledger) lists, each paged; only the active tab is fetched. */
export function PointsTabs() {
    const { t } = useTranslation();
    const [tab, setTab] = useState<Tab>('activity');
    const [activityPage, setActivityPage] = useState(0);
    const [historyPage, setHistoryPage] = useState(0);

    const conversions = useApiQuery(() => pointsService.getConversions(activityPage, PAGE_SIZE), `conversions:${activityPage}`, tab === 'activity');
    const ledger = useApiQuery(() => pointsService.getLedger(historyPage, PAGE_SIZE), `ledger:${historyPage}`, tab === 'history');

    const renderPaged = <T,>(
        query: { data: PagedResponse<T> | null; error: unknown; isLoading: boolean; reload: () => void },
        onPageChange: (page: number) => void,
        renderList: (items: T[]) => React.ReactNode,
    ) => {
        if (query.error) return <ErrorState message={getApiErrorMessage(query.error, t)} onRetry={query.reload} />;
        if (!query.data) return <SkeletonRows />;
        if (query.data.content.length === 0) return <EmptyState message={t('points.empty')} />;
        return (
            <>
                {renderList(query.data.content)}
                <Pagination page={query.data.page} onPageChange={onPageChange} disabled={query.isLoading} />
            </>
        );
    };

    return (
        <section className={ui.card}>
            <div role="group" aria-label={t('points.tabsLabel')} className="relative mb-4 inline-flex rounded-xl bg-black/25 p-1">
                <SlidingMarker activeKey={tab} className="inset-y-1 rounded-lg bg-indigo-600" />
                <button type="button" aria-pressed={tab === 'activity'} className={tabClass(tab === 'activity')} onClick={() => setTab('activity')}>
                    {t('points.tabActivity')}
                </button>
                <button type="button" aria-pressed={tab === 'history'} className={tabClass(tab === 'history')} onClick={() => setTab('history')}>
                    {t('points.tabHistory')}
                </button>
            </div>
            <div key={tab} className="motion-safe:animate-fade-in">
                {tab === 'activity'
                    ? renderPaged(conversions, setActivityPage, items => <ConversionList conversions={items} />)
                    : renderPaged(ledger, setHistoryPage, items => <LedgerHistory entries={items} />)}
            </div>
        </section>
    );
}
