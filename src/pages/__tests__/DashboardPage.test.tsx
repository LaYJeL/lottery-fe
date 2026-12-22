import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../keycloak', () => ({ default: { authenticated: true } }));
vi.mock('@react-keycloak/web', () => ({ useKeycloak: () => ({ keycloak: { authenticated: true }, initialized: true }) }));
vi.mock('../../api/dashboardService', () => ({
    dashboardService: { getStats: vi.fn(), getRecentActivity: vi.fn(), getUpcomingDraws: vi.fn() },
}));
vi.mock('../../api/userService', () => ({ userService: { getProfile: vi.fn() } }));
vi.mock('../../api/pointsService', () => ({ pointsService: { getBalance: vi.fn(), getLedger: vi.fn() } }));
vi.mock('../../api/redemptionService', () => ({ redemptionService: { getOptions: vi.fn() } }));
vi.mock('../../api/gamificationService', () => ({ gamificationService: { getSummary: vi.fn(), checkIn: vi.fn() } }));

import DashboardPage from '../DashboardPage';
import { gamificationService } from '../../api/gamificationService';
import { dashboardService } from '../../api/dashboardService';
import { userService } from '../../api/userService';
import { pointsService } from '../../api/pointsService';
import { redemptionService } from '../../api/redemptionService';
import {
    aBalance, aGamificationSummary, aLedgerEntry, aLevel, anOption, aPage, aStreak, aUserProfile, onboardingSteps,
} from '../../test/builders';
import { ApiError } from '../../api/client';

describe('DashboardPage (legacy money off)', () => {
    beforeEach(() => {
        window.localStorage.clear();
        vi.mocked(gamificationService.getSummary).mockReset().mockResolvedValue(aGamificationSummary());
        vi.mocked(gamificationService.checkIn).mockReset();
        vi.mocked(userService.getProfile).mockResolvedValue(aUserProfile({ firstName: 'Olena', reputation: 340 }));
        vi.mocked(pointsService.getBalance).mockResolvedValue(aBalance({ available: 5600, pending: 2100 }));
        vi.mocked(pointsService.getLedger).mockResolvedValue(aPage([aLedgerEntry({ transactionType: 'CONVERSION_RELEASE' })]));
        vi.mocked(redemptionService.getOptions).mockResolvedValue([anOption({ title: 'Gift card 500 UAH', pointsCost: 13000 })]);
    });

    it('shows points stats, progress and recent activity without calling the legacy dashboard API', async () => {
        render(<MemoryRouter><DashboardPage /></MemoryRouter>);

        expect(await screen.findByText('Welcome back, Olena!')).toBeInTheDocument();
        expect(await screen.findByText('5,600')).toBeInTheDocument();
        expect(screen.getByText('Available points')).toBeInTheDocument();
        expect(screen.getByText('2,100')).toBeInTheDocument();
        expect(screen.getByText('Reputation')).toBeInTheDocument();
        expect(await screen.findByText('340')).toBeInTheDocument();
        expect(await screen.findByText('Reward available')).toBeInTheDocument();
        expect(await screen.findByText('Gift card 500 UAH')).toBeInTheDocument();
        expect(screen.getByText('7,400 pts to go')).toBeInTheDocument();
        expect(pointsService.getLedger).toHaveBeenCalledWith(0, 5);

        for (const name of ['Browse offers', 'Surveys & tasks', 'Complete tasks']) {
            expect(screen.getByRole('link', { name })).toBeInTheDocument();
        }
        expect(screen.queryByRole('link', { name: 'Browse Lotteries' })).not.toBeInTheDocument();
        expect(dashboardService.getStats).not.toHaveBeenCalled();
        expect(dashboardService.getRecentActivity).not.toHaveBeenCalled();
        expect(dashboardService.getUpcomingDraws).not.toHaveBeenCalled();
    });

    it('shows the level, the way to the next one and the streak', async () => {
        render(<MemoryRouter><DashboardPage /></MemoryRouter>);

        expect(await screen.findByRole('heading', { name: 'Silver level' })).toBeInTheDocument();
        expect(screen.getByText('+3% on every reward')).toBeInTheDocument();
        expect(screen.getByText('10,000 pts to Gold. It adds 5% to every reward.')).toBeInTheDocument();
        await waitFor(() => expect(screen.getByRole('progressbar', { name: 'Progress to Gold' })).toHaveValue(50));
        expect(screen.getByRole('progressbar', { name: 'Progress to Silver' })).toHaveValue(100);
        expect(screen.getByRole('heading', { name: '4-day streak' })).toBeInTheDocument();
        expect(screen.getByText('Check-ins in the last 7 days: 4')).toBeInTheDocument();
    });

    it('checks in and shows the updated streak without loading the summary again', async () => {
        vi.mocked(gamificationService.checkIn).mockResolvedValue(
            aGamificationSummary({ streak: aStreak({ current: 5, longest: 5, checkedInToday: true }) }));
        const user = userEvent.setup();
        render(<MemoryRouter><DashboardPage /></MemoryRouter>);

        await user.click(await screen.findByRole('button', { name: 'Check in' }));

        expect(await screen.findByRole('heading', { name: '5-day streak' })).toBeInTheDocument();
        expect(screen.getByText('Checked in today')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Check in' })).not.toBeInTheDocument();
        expect(gamificationService.getSummary).toHaveBeenCalledTimes(1);
    });

    it('keeps the check-in button and shows the error when the check-in fails', async () => {
        vi.mocked(gamificationService.checkIn).mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', 'raw', null));
        const user = userEvent.setup();
        render(<MemoryRouter><DashboardPage /></MemoryRouter>);

        await user.click(await screen.findByRole('button', { name: 'Check in' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please try again.');
        expect(screen.getByRole('button', { name: 'Check in' })).toBeEnabled();
    });

    it('shows open first steps with links and remembers that the user hid them', async () => {
        vi.mocked(userService.getProfile).mockResolvedValue(aUserProfile({ id: 'user-new' }));
        vi.mocked(gamificationService.getSummary).mockResolvedValue(aGamificationSummary({
            level: aLevel({ current: 'BRONZE', earnedPoints: 0, bonusRate: 0, next: 'SILVER', pointsToNext: 5000, progressPercent: 0 }),
            onboarding: onboardingSteps({ offerStarted: false, rewardEarned: false }),
        }));
        const user = userEvent.setup();
        const view = render(<MemoryRouter><DashboardPage /></MemoryRouter>);

        expect(await screen.findByRole('heading', { name: 'Get your first reward' })).toBeInTheDocument();
        expect(screen.getByText('3 of 5')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Start an offer' })).toHaveAttribute('href', '/offers');
        expect(screen.queryByRole('link', { name: 'Add your phone number' })).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Hide' }));
        expect(screen.queryByRole('heading', { name: 'Get your first reward' })).not.toBeInTheDocument();
        view.unmount();
        render(<MemoryRouter><DashboardPage /></MemoryRouter>);
        expect(await screen.findByRole('heading', { name: 'Bronze level' })).toBeInTheDocument();
        await screen.findByText('Welcome back, Olena!');
        expect(screen.queryByRole('heading', { name: 'Get your first reward' })).not.toBeInTheDocument();
    });

    it('celebrates a level above the last seen one exactly once', async () => {
        vi.mocked(userService.getProfile).mockResolvedValue(aUserProfile({ id: 'user-up' }));
        window.localStorage.setItem('level-seen:user-up', 'BRONZE');
        const user = userEvent.setup();
        const view = render(<MemoryRouter><DashboardPage /></MemoryRouter>);

        const dialog = await screen.findByRole('dialog', { name: 'You reached Silver' });
        expect(dialog).toHaveTextContent('From now on every reward gets +3%.');
        await user.click(screen.getByRole('button', { name: 'Keep earning' }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        view.unmount();

        render(<MemoryRouter><DashboardPage /></MemoryRouter>);
        expect(await screen.findByRole('heading', { name: 'Silver level' })).toBeInTheDocument();
        await screen.findByText('Welcome back, Olena!');
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('does not celebrate on the first visit from a device', async () => {
        vi.mocked(userService.getProfile).mockResolvedValue(aUserProfile({ id: 'user-first' }));
        render(<MemoryRouter><DashboardPage /></MemoryRouter>);

        await waitFor(() => expect(window.localStorage.getItem('level-seen:user-first')).toBe('SILVER'));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('keeps the points visible when the level fails to load', async () => {
        vi.mocked(gamificationService.getSummary).mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', 'raw', null));
        render(<MemoryRouter><DashboardPage /></MemoryRouter>);

        expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please try again.');
        expect(await screen.findByText('5,600')).toBeInTheDocument();
    });

    it('shows a retryable error when the profile fails to load', async () => {
        vi.mocked(userService.getProfile)
            .mockRejectedValueOnce(new ApiError(500, 'INTERNAL_ERROR', 'raw', null))
            .mockResolvedValueOnce(aUserProfile({ firstName: 'Olena', reputation: 340 }));
        const user = userEvent.setup();
        render(<MemoryRouter><DashboardPage /></MemoryRouter>);

        expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please try again.');
        expect(screen.getByText('—')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Retry' }));

        expect(await screen.findByText('340')).toBeInTheDocument();
        expect(screen.getByText('Welcome back, Olena!')).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
