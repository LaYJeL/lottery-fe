import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Settings } from 'lucide-react';
import { taskService } from '../api/taskService';
import { userService } from '../api/userService';
import { features } from '../config/features';
import { useApiQuery } from '../hooks/useApiQuery';
import { useAuth } from '../hooks/useAuth';
import { useFormatters } from '../hooks/useFormatters';
import { useToast } from '../hooks/useToast';
import type { TaskCategory } from '../types/task';
import { getApiErrorMessage } from '../utils/apiErrorMessage';
import { CountUp } from '../components/common/CountUp';
import { PageHeader } from '../components/common/PageHeader';
import { SkeletonRows } from '../components/common/Skeletons';
import { EmptyState, ErrorState } from '../components/common/StateMessages';
import { AchievementsCard, AdminTasksPanel, ReputationBanner, ReputationBenefits, TaskSection } from '../components/tasks';
import { Button } from '../components/ui/Button';
import { ToastContainer } from '../components/ui/Toast';
import { ui } from '../styles/classes';

const SECTIONS: { category: TaskCategory; titleKey: string; subtitleKey?: string }[] = [
    { category: 'DAILY', titleKey: 'tasks.daily.title', subtitleKey: 'tasks.daily.subtitle' },
    { category: 'WEEKLY', titleKey: 'tasks.weekly.title', subtitleKey: 'tasks.weekly.subtitle' },
    { category: 'ONETIME', titleKey: 'tasks.oneTime.title', subtitleKey: 'tasks.oneTime.subtitle' },
    { category: 'SPECIAL', titleKey: 'tasks.special.title' },
];

const TasksPage = () => {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const { isAdmin } = useAuth();
    const toast = useToast();
    const profile = useApiQuery(userService.getProfile, 'profile');
    const tasks = useApiQuery(taskService.getMyTasks, 'my-tasks');
    const [claimingTaskId, setClaimingTaskId] = useState<string | null>(null);
    const [claimedTaskId, setClaimedTaskId] = useState<string | null>(null);
    const [isAdminMode, setIsAdminMode] = useState(false);
    const user = profile.data;

    const handleClaim = async (taskId: string) => {
        setClaimingTaskId(taskId);
        try {
            await taskService.claimReward(taskId);
            setClaimedTaskId(taskId);
            toast.success(t('tasks.claimSuccess'));
            tasks.reload();
            profile.reload();
        } catch (error) {
            toast.error(getApiErrorMessage(error, t));
        } finally {
            setClaimingTaskId(null);
        }
    };

    const renderTasks = () => {
        if (tasks.error) return <ErrorState message={getApiErrorMessage(tasks.error, t)} onRetry={tasks.reload} />;
        if (!tasks.data) return <div className={ui.card}><SkeletonRows /></div>;
        const list = tasks.data;
        return (
            <>
                {list.length === 0 && <EmptyState message={t('tasks.empty')} />}
                {SECTIONS.map(({ category, titleKey, subtitleKey }) => (
                    <TaskSection
                        key={category}
                        title={t(titleKey)}
                        subtitle={subtitleKey && t(subtitleKey)}
                        tasks={list.filter(task => task.category === category)}
                        claimingTaskId={claimingTaskId}
                        claimedTaskId={claimedTaskId}
                        onClaim={handleClaim}
                    />
                ))}
                <AchievementsCard achievements={list.filter(task => task.category === 'ACHIEVEMENT')} />
            </>
        );
    };

    return (
        <div className={ui.page}>
            <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
            <PageHeader
                title={t(isAdminMode ? 'tasks.adminTitle' : 'tasks.title')}
                subtitle={t(isAdminMode ? 'tasks.adminSubtitle' : 'tasks.subtitle')}
                action={(
                    <div className="flex flex-wrap items-center gap-6">
                        {!isAdminMode && user && (
                            <p className="flex items-baseline gap-2">
                                <span className="text-sm text-slate-400">{t('tasks.reputation')}</span>
                                <span className="font-display text-2xl font-semibold tabular-nums"><CountUp value={user.reputation} format={fmt.points} /></span>
                            </p>
                        )}
                        {isAdmin && (
                            <Button variant={isAdminMode ? 'primary' : 'secondary'} leftIcon={<Settings size={18} aria-hidden="true" />} onClick={() => setIsAdminMode(on => !on)}>
                                {t(isAdminMode ? 'tasks.exitAdmin' : 'tasks.adminMode')}
                            </Button>
                        )}
                    </div>
                )}
            />
            {isAdminMode ? <AdminTasksPanel toast={toast} /> : (
                <div className="flex flex-col gap-4">
                    {/* The legacy reputation tiers share their names with the points levels, so they stay with the legacy features. */}
                    {user && features.legacyMoney && <ReputationBanner user={user} />}
                    {renderTasks()}
                    <ReputationBenefits />
                </div>
            )}
        </div>
    );
};

export default TasksPage;
