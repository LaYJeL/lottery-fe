import { useTranslation } from 'react-i18next';
import { CalendarCheck, ListChecks, ShieldCheck, Ticket, Users, Vote } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { TaskActionType, UserTaskDto } from '../../types/task';
import { HexTile } from '../brand/HexTile';
import { Burst } from '../common/Burst';
import { ProgressBar } from '../common/ProgressBar';
import { Tick } from '../common/Tick';
import { Button } from '../ui/Button';

interface TaskCardProps {
    task: UserTaskDto;
    isClaiming: boolean;
    /** The reward was claimed just now, not on an earlier visit. */
    isJustClaimed: boolean;
    onClaim: (taskId: string) => void;
}

const ACTION_ICONS: Record<TaskActionType, LucideIcon> = {
    LOGIN: CalendarCheck,
    PURCHASE_TICKET: Ticket,
    REFERRAL: Users,
    VOTE: Vote,
    VERIFY_ID: ShieldCheck,
    CHECK_RESULTS: ListChecks,
};

export function TaskCard({ task, isClaiming, isJustClaimed, onClaim }: TaskCardProps) {
    const { t } = useTranslation();
    const Icon = ACTION_ICONS[task.actionType] ?? ListChecks;
    const isClaimed = task.status === 'CLAIMED';

    return (
        <li className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-start gap-4">
                <span className="relative">
                    <HexTile tone={isClaimed ? 'success' : 'brand'}>
                        {isClaimed ? <Tick isAnimated={isJustClaimed} /> : <Icon size={18} />}
                    </HexTile>
                    {isJustClaimed && <Burst className="text-green-300 [--reach:44px]" />}
                </span>
                <div className="min-w-0 flex-1">
                    <p className="font-medium text-white">{task.title}</p>
                    <p className="text-sm text-slate-400">{task.description}</p>
                    {task.targetCount > 1 && (
                        <div className="mt-2 flex max-w-sm items-center gap-3">
                            <ProgressBar value={task.currentCount} max={task.targetCount} label={t('tasks.progressLabel', { title: task.title })} size="sm" />
                            <span className="shrink-0 text-sm tabular-nums text-slate-300">{task.currentCount}/{task.targetCount}</span>
                        </div>
                    )}
                </div>
            </div>
            <div className="flex shrink-0 items-center justify-between gap-4 pl-15 sm:pl-0">
                {/* Task rewards are reputation, not redeemable points (spec 11.6). */}
                <span className="font-semibold tabular-nums text-yellow-300">{t('tasks.reputationReward', { points: task.rewardPoints })}</span>
                {task.status === 'COMPLETED' ? (
                    <Button size="sm" isLoading={isClaiming} onClick={() => onClaim(task.taskId)}>{t('tasks.claim')}</Button>
                ) : (
                    <span className={`text-sm ${isClaimed ? 'font-medium text-green-300' : 'text-slate-400'}`}>
                        {t(isClaimed ? 'tasks.claimed' : 'tasks.inProgress')}
                    </span>
                )}
            </div>
        </li>
    );
}
