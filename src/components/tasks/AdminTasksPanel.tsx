import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminTaskService } from '../../api/adminTaskService';
import type { TaskDto } from '../../types/task';
import { useApiQuery } from '../../hooks/useApiQuery';
import type { useToast } from '../../hooks/useToast';
import { getApiErrorMessage } from '../../utils/apiErrorMessage';
import { ErrorState } from '../common/StateMessages';
import { AdminTaskList } from './AdminTaskList';
import { TaskFormModal } from './TaskFormModal';

interface AdminTasksPanelProps {
    toast: Pick<ReturnType<typeof useToast>, 'success' | 'error'>;
}

const NEW_TASK: Partial<TaskDto> = {
    title: '',
    description: '',
    category: 'DAILY',
    actionType: 'LOGIN',
    targetCount: 1,
    rewardPoints: 10,
    rewardCurrency: 0,
    active: true,
    conditionValue: '',
    icon: '',
};

/** Create, edit and delete task definitions (admins only; the backend enforces the role). */
export function AdminTasksPanel({ toast }: AdminTasksPanelProps) {
    const { success, error } = toast;
    const { t } = useTranslation();
    const tasks = useApiQuery(adminTaskService.getAllTasks, 'admin-tasks');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<TaskDto | null>(null);
    const [formData, setFormData] = useState<Partial<TaskDto>>(NEW_TASK);

    const openForm = (task: TaskDto | null) => {
        setEditingTask(task);
        setFormData(task ? { ...task } : NEW_TASK);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;
        try {
            await adminTaskService.deleteTask(id);
            success('Task deleted successfully.');
            tasks.reload();
        } catch {
            error('Failed to delete task. Please try again.');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingTask) {
                await adminTaskService.updateTask(editingTask.id, formData);
                success('Task updated successfully.');
            } else {
                await adminTaskService.createTask(formData);
                success('Task created successfully.');
            }
            setIsModalOpen(false);
            tasks.reload();
        } catch {
            error('Failed to save task. Please try again.');
        }
    };

    return (
        <>
            {tasks.error != null && <ErrorState message={getApiErrorMessage(tasks.error, t)} onRetry={tasks.reload} />}
            <AdminTaskList
                tasks={tasks.data ?? []}
                isLoading={tasks.isLoading}
                onCreateTask={() => openForm(null)}
                onEditTask={openForm}
                onDeleteTask={handleDelete}
            />
            <TaskFormModal
                isOpen={isModalOpen}
                editingTask={editingTask}
                formData={formData}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleSubmit}
                onFormChange={setFormData}
            />
        </>
    );
}
