import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { pointsService } from '../../api/pointsService';
import { useApiQuery } from '../../hooks/useApiQuery';
import type { PagedResponse } from '../../types/common';
import { ConversionList } from './ConversionList';
import { LedgerHistory } from './LedgerHistory';
import { Pagination } from '../common/Pagination';
import { SkeletonRows } from '../common/Skeletons';
import { EmptyState, ErrorState } from '../common/StateMessages';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';
import { focusRing, ui } from '../../styles/classes';

type Tab = 'activity' | 'history';

const PAGE_SIZE = 20;

const tabClass = (active: boolean) => `rounded-xl px-4 py-2 text-sm font-medium transition-colors ${focusRing} ${
    active ? 'bg-indigo-600 text-white shadow' : 'text-slate-300 hover:bg-white/5 hover:text-white'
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
            <div role="group" aria-label={t('points.tabsLabel')} className="mb-4 inline-flex gap-1 rounded-2xl border border-white/10 bg-slate-900/40 p-1">
                <button type="button" aria-pressed={tab === 'activity'} className={tabClass(tab === 'activity')} onClick={() => setTab('activity')}>
                    {t('points.tabActivity')}
                </button>
                <button type="button" aria-pressed={tab === 'history'} className={tabClass(tab === 'history')} onClick={() => setTab('history')}>
                    {t('points.tabHistory')}
                </button>
            </div>
            {tab === 'activity'
                ? renderPaged(conversions, setActivityPage, items => <ConversionList conversions={items} />)
                : renderPaged(ledger, setHistoryPage, items => <LedgerHistory entries={items} />)}
        </section>
    );
}
