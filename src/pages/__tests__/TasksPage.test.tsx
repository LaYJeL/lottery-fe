import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../keycloak', () => ({ default: { authenticated: true } }));
vi.mock('@react-keycloak/web', () => ({
    useKeycloak: () => ({ keycloak: { authenticated: true, hasRealmRole: () => false }, initialized: true }),
}));
vi.mock('../../api/userService', () => ({ userService: { getProfile: vi.fn() } }));
vi.mock('../../api/taskService', () => ({ taskService: { getMyTasks: vi.fn(), claimReward: vi.fn() } }));

import TasksPage from '../TasksPage';
import { ApiError } from '../../api/client';
import { taskService } from '../../api/taskService';
import { userService } from '../../api/userService';
import { aTask, aUserProfile } from '../../test/builders';

const getMyTasks = vi.mocked(taskService.getMyTasks);
const claimReward = vi.mocked(taskService.claimReward);

describe('TasksPage', () => {
    beforeEach(() => {
        vi.mocked(userService.getProfile).mockResolvedValue(aUserProfile({ reputation: 340 }));
        getMyTasks.mockReset().mockResolvedValue([aTask({ title: 'Sign in today', status: 'COMPLETED' })]);
        claimReward.mockReset().mockResolvedValue(undefined);
    });

    it('requests the tasks once, not on every render', async () => {
        render(<TasksPage />);
        expect(await screen.findByText('Sign in today')).toBeInTheDocument();
        await act(() => new Promise(resolve => setTimeout(resolve, 100)));
        expect(getMyTasks).toHaveBeenCalledTimes(1);
        expect(screen.getByText('340')).toBeInTheDocument();
    });

    it('claims a finished task and shows it as claimed', async () => {
        const task = aTask({ title: 'Sign in today', status: 'COMPLETED' });
        getMyTasks.mockResolvedValueOnce([task]).mockResolvedValue([{ ...task, status: 'CLAIMED' }]);
        const user = userEvent.setup();
        render(<TasksPage />);

        await user.click(await screen.findByRole('button', { name: 'Claim' }));

        expect(claimReward).toHaveBeenCalledWith(task.taskId);
        expect(await screen.findByText('Claimed')).toBeInTheDocument();
        expect(screen.getByRole('alert')).toHaveTextContent('Reward claimed');
        expect(screen.queryByRole('button', { name: 'Claim' })).not.toBeInTheDocument();
    });

    it('keeps the button and shows the reason when the claim fails', async () => {
        claimReward.mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', 'raw', null));
        const user = userEvent.setup();
        render(<TasksPage />);

        await user.click(await screen.findByRole('button', { name: 'Claim' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please try again.');
        expect(screen.getByRole('button', { name: 'Claim' })).toBeEnabled();
    });

    it('shows a retryable error and an empty state', async () => {
        getMyTasks.mockReset().mockRejectedValueOnce(new ApiError(500, 'INTERNAL_ERROR', 'raw', null)).mockResolvedValue([]);
        const user = userEvent.setup();
        render(<TasksPage />);

        await user.click(await screen.findByRole('button', { name: 'Retry' }));
        expect(await screen.findByText('No tasks right now')).toBeInTheDocument();
    });
});
