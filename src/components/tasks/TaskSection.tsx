import { useId } from 'react';
import type { UserTaskDto } from '../../types/task';
import { ui } from '../../styles/classes';
import { TaskCard } from './TaskCard';

interface TaskSectionProps {
    title: string;
    subtitle?: string;
    tasks: UserTaskDto[];
    claimingTaskId: string | null;
    claimedTaskId: string | null;
    onClaim: (taskId: string) => void;
}

export function TaskSection({ title, subtitle, tasks, claimingTaskId, claimedTaskId, onClaim }: TaskSectionProps) {
    const titleId = useId();
    if (tasks.length === 0) return null;

    return (
        <section className={ui.card} aria-labelledby={titleId}>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 id={titleId} className={ui.sectionTitle}>{title}</h2>
                {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
            </div>
            <ul className="divide-y divide-white/8">
                {tasks.map(task => (
                    <TaskCard
                        key={task.taskId}
                        task={task}
                        isClaiming={claimingTaskId === task.taskId}
                        isJustClaimed={claimedTaskId === task.taskId && task.status === 'CLAIMED'}
                        onClaim={onClaim}
                    />
                ))}
            </ul>
        </section>
    );
}
