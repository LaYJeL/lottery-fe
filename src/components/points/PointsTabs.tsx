import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { pointsService } from '../../api/pointsService';
import { useApiQuery } from '../../hooks/useApiQuery';
import type { PagedResponse } from '../../types/common';
import { ConversionList } from './ConversionList';
import { LedgerHistory } from './LedgerHistory';
import { Pagination } from '../common/Pagination';
import { SegmentedControl } from '../common/SegmentedControl';
import { SkeletonRows } from '../common/Skeletons';
import { EmptyState, ErrorState } from '../common/StateMessages';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';
import { ui } from '../../styles/classes';

type Tab = 'activity' | 'history';

const PAGE_SIZE = 20;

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
            <SegmentedControl
                label={t('points.tabsLabel')}
                items={[{ key: 'activity', label: t('points.tabActivity') }, { key: 'history', label: t('points.tabHistory') }]}
                active={tab}
                onChange={setTab}
            />
            <div key={tab} className="motion-safe:animate-fade-in">
                {tab === 'activity'
                    ? renderPaged(conversions, setActivityPage, items => <ConversionList conversions={items} />)
                    : renderPaged(ledger, setHistoryPage, items => <LedgerHistory entries={items} />)}
            </div>
        </section>
    );
}
