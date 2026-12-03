import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../keycloak', () => ({ default: { authenticated: true, tokenParsed: {} } }));
vi.mock('../../api/pointsService', () => ({ pointsService: { getBalance: vi.fn() } }));
vi.mock('../../api/redemptionService', () => ({
    redemptionService: {
        getOptions: vi.fn(), getEligibility: vi.fn(), getMyRedemptions: vi.fn(),
        createRedemption: vi.fn(), cancelRedemption: vi.fn(),
    },
}));

import RedeemPage from '../RedeemPage';
import { pointsService } from '../../api/pointsService';
import { redemptionService } from '../../api/redemptionService';
import { formatDateTime } from '../../utils/format';
import { aBalance, anEligibility, anOption, aPage, aRedemption } from '../../test/builders';

const mocks = {
    getBalance: vi.mocked(pointsService.getBalance),
    getOptions: vi.mocked(redemptionService.getOptions),
    getEligibility: vi.mocked(redemptionService.getEligibility),
    getMyRedemptions: vi.mocked(redemptionService.getMyRedemptions),
};

const affordable = anOption({ code: 'AFFORDABLE', title: 'Small card', pointsCost: 5000 });
const tooExpensive = anOption({ code: 'EXPENSIVE', title: 'Big card', pointsCost: 50000 });
const overCap = anOption({ code: 'OVER_CAP', title: 'Capped card', pointsCost: 9000 });

const renderPage = () => render(<MemoryRouter><RedeemPage /></MemoryRouter>);
const optionButton = async (code: string) => within(await screen.findByTestId(`option-${code}`)).getByRole('button', { name: 'Redeem' });

describe('RedeemPage', () => {
    beforeEach(() => {
        mocks.getBalance.mockReset().mockResolvedValue(aBalance({ available: 10000 }));
        mocks.getOptions.mockReset().mockResolvedValue([affordable, tooExpensive, overCap]);
        mocks.getEligibility.mockReset().mockResolvedValue(anEligibility({ remainingDailyPoints: 8000, remainingWeeklyPoints: 100000 }));
        mocks.getMyRedemptions.mockReset().mockResolvedValue(aPage([]));
    });

    it('renders every eligibility reason with the profile link and the eligible-from date', async () => {
        const eligibleFrom = '2027-01-16T10:00:00Z';
        mocks.getEligibility.mockResolvedValue(anEligibility({
            eligible: false,
            reasons: ['PHONE_NOT_VERIFIED', 'ACCOUNT_TOO_NEW'],
            eligibleFrom,
        }));
        renderPage();

        expect(await screen.findByText("You can't redeem yet", { selector: 'h2' })).toBeInTheDocument();
        expect(screen.getByText('Verify your phone number to redeem')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Go to profile' })).toHaveAttribute('href', '/profile');
        expect(screen.getByText(`Redemptions open on ${formatDateTime(eligibleFrom, 'en')}`)).toBeInTheDocument();
    });

    it('disables options that are unaffordable or above the remaining cap', async () => {
        renderPage();

        expect(await optionButton('AFFORDABLE')).toBeEnabled();

        const expensive = await screen.findByTestId('option-EXPENSIVE');
        expect(within(expensive).getByRole('button', { name: 'Redeem' })).toBeDisabled();
        expect(within(expensive).getByText('Not enough available points')).toBeInTheDocument();
        expect(within(expensive).getByText('40,000 pts to go')).toBeInTheDocument();

        const capped = await screen.findByTestId('option-OVER_CAP');
        expect(within(capped).getByRole('button', { name: 'Redeem' })).toBeDisabled();
        expect(within(capped).getByText('Exceeds your remaining redemption limit')).toBeInTheDocument();
    });

    it('disables every option when the user is not eligible', async () => {
        mocks.getEligibility.mockResolvedValue(anEligibility({ eligible: false, reasons: ['PENDING_EXISTS'] }));
        renderPage();

        expect(await screen.findByText('You already have a request in progress')).toBeInTheDocument();
        expect(await optionButton('AFFORDABLE')).toBeDisabled();
    });

    it('shows approved voucher codes with a copy button, rejection reasons and cancel for pending', async () => {
        mocks.getMyRedemptions.mockResolvedValue(aPage([
            aRedemption({ status: 'APPROVED', voucherCode: 'ABCD-1234', optionTitle: 'Approved card' }),
            aRedemption({ status: 'REJECTED', rejectionReason: 'Duplicate account', optionTitle: 'Rejected card' }),
            aRedemption({ status: 'PENDING', optionTitle: 'Pending card' }),
        ]));
        renderPage();

        expect(await screen.findByText('ABCD-1234')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Copy voucher code' })).toBeInTheDocument();
        expect(screen.getByText('Reason: Duplicate account')).toBeInTheDocument();
        expect(screen.getAllByRole('button', { name: 'Cancel request' })).toHaveLength(1);
    });
});
