import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../keycloak', () => ({ default: { authenticated: true } }));
vi.mock('@react-keycloak/web', () => ({ useKeycloak: () => ({ keycloak: { authenticated: true }, initialized: true }) }));
vi.mock('../../api/dashboardService', () => ({
    dashboardService: { getStats: vi.fn(), getRecentActivity: vi.fn(), getUpcomingDraws: vi.fn() },
}));
vi.mock('../../api/userService', () => ({ userService: { getProfile: vi.fn() } }));
vi.mock('../../api/pointsService', () => ({ pointsService: { getBalance: vi.fn(), getLedger: vi.fn() } }));
vi.mock('../../api/redemptionService', () => ({ redemptionService: { getOptions: vi.fn() } }));

import DashboardPage from '../DashboardPage';
import { dashboardService } from '../../api/dashboardService';
import { userService } from '../../api/userService';
import { pointsService } from '../../api/pointsService';
import { redemptionService } from '../../api/redemptionService';
import { aBalance, aLedgerEntry, anOption, aPage, aUserProfile } from '../../test/builders';

describe('DashboardPage (legacy money off)', () => {
    beforeEach(() => {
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
});
