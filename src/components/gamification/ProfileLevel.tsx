import { useTranslation } from 'react-i18next';
import { gamificationService } from '../../api/gamificationService';
import { useApiQuery } from '../../hooks/useApiQuery';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';
import { ui } from '../../styles/classes';
import { SkeletonRows } from '../common/Skeletons';
import { ErrorState } from '../common/StateMessages';
import { LevelCard } from './LevelCard';

/** The level card with its own request, for pages that show nothing else from the gamification summary. */
export function ProfileLevel() {
    const { t } = useTranslation();
    const { data, error, reload } = useApiQuery(gamificationService.getSummary, 'gamification');
    if (error) return <ErrorState message={getApiErrorMessage(error, t)} onRetry={reload} />;
    return data ? <LevelCard summary={data} /> : <div className={ui.card}><SkeletonRows count={2} /></div>;
}
