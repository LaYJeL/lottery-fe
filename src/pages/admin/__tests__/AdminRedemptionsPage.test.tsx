import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../../keycloak', () => ({ default: { authenticated: true, tokenParsed: {} } }));
vi.mock('../../../api/adminRedemptionService', () => ({
    adminRedemptionService: { list: vi.fn(), get: vi.fn(), approve: vi.fn(), reject: vi.fn() },
}));
vi.mock('../../../api/adminUserService', () => ({ adminUserService: { setPhoneVerification: vi.fn() } }));

import AdminRedemptionsPage from '../AdminRedemptionsPage';
import { adminRedemptionService } from '../../../api/adminRedemptionService';
import { adminUserService } from '../../../api/adminUserService';
import { ApiError } from '../../../api/client';
import { aPage, anAdminRedemption, anAdminUserStats } from '../../../test/builders';

const mocks = {
    list: vi.mocked(adminRedemptionService.list),
    get: vi.mocked(adminRedemptionService.get),
    approve: vi.mocked(adminRedemptionService.approve),
    reject: vi.mocked(adminRedemptionService.reject),
    setPhoneVerification: vi.mocked(adminUserService.setPhoneVerification),
};

const pending = anAdminRedemption({ id: 'red-pending', status: 'PENDING', optionTitle: 'Gift card 500 UAH' });

const renderPage = () => render(<MemoryRouter><AdminRedemptionsPage /></MemoryRouter>);
const row = async (id: string) => within(await screen.findByTestId(`redemption-${id}`));
const dialog = () => within(screen.getByRole('dialog'));

describe('AdminRedemptionsPage', () => {
    beforeEach(() => {
        Object.values(mocks).forEach(mock => mock.mockReset());
        mocks.list.mockResolvedValue(aPage([pending]));
    });

    it('loads the PENDING queue by default and reloads when the status filter changes', async () => {
        const user = userEvent.setup();
        renderPage();

        await row('red-pending');
        expect(mocks.list).toHaveBeenCalledWith({ status: 'PENDING', page: 0, size: 20 });
        await user.selectOptions(screen.getByLabelText('Status'), 'All');

        await waitFor(() => expect(mocks.list).toHaveBeenLastCalledWith({ status: undefined, page: 0, size: 20 }));
    });

    it('requires a voucher code or a reference before approving', async () => {
        const user = userEvent.setup();
        renderPage();

        await user.click((await row('red-pending')).getByRole('button', { name: 'Approve' }));
        await user.click(dialog().getByRole('button', { name: 'Approve' }));

        expect(dialog().getByText('Enter a voucher code or a reference')).toBeInTheDocument();
        expect(mocks.approve).not.toHaveBeenCalled();
    });

    it('approves with the entered code, shows a toast and refreshes the list', async () => {
        mocks.approve.mockResolvedValue({ ...pending, status: 'APPROVED' });
        const user = userEvent.setup();
        renderPage();

        await user.click((await row('red-pending')).getByRole('button', { name: 'Approve' }));
        await user.type(dialog().getByLabelText('Voucher code'), ' GIFT-1234 ');
        await user.click(dialog().getByRole('button', { name: 'Approve' }));

        await waitFor(() => expect(mocks.approve).toHaveBeenCalledWith('red-pending', {
            voucherCode: 'GIFT-1234', fulfillmentReference: null, adminNote: null,
        }));
        expect(await screen.findByText('Redemption approved')).toBeInTheDocument();
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(mocks.list).toHaveBeenCalledTimes(2);
    });

    it('shows backend decision errors inline in the dialog', async () => {
        mocks.approve.mockRejectedValue(new ApiError(409, 'USER_HAS_DEBT', 'raw', null));
        const user = userEvent.setup();
        renderPage();

        await user.click((await row('red-pending')).getByRole('button', { name: 'Approve' }));
        await user.type(dialog().getByLabelText('Fulfilment reference'), 'ORDER-77');
        await user.click(dialog().getByRole('button', { name: 'Approve' }));

        expect(await dialog().findByRole('alert')).toHaveTextContent('The user has outstanding debt; reject this request.');
        expect(mocks.list).toHaveBeenCalledTimes(1);
    });

    it('requires a reason to reject, then rejects and refreshes the list', async () => {
        mocks.reject.mockResolvedValue({ ...pending, status: 'REJECTED' });
        const user = userEvent.setup();
        renderPage();

        await user.click((await row('red-pending')).getByRole('button', { name: 'Reject' }));
        await user.click(dialog().getByRole('button', { name: 'Reject' }));
        expect(dialog().getByText('This field is required')).toBeInTheDocument();
        expect(mocks.reject).not.toHaveBeenCalled();

        await user.type(dialog().getByLabelText('Rejection reason'), 'Duplicate account');
        await user.click(dialog().getByRole('button', { name: 'Reject' }));

        await waitFor(() => expect(mocks.reject).toHaveBeenCalledWith('red-pending', { reason: 'Duplicate account' }));
        expect(await screen.findByText('Redemption rejected')).toBeInTheDocument();
        expect(mocks.list).toHaveBeenCalledTimes(2);
    });

    it('shows the masked voucher code and loads the full code on "Show code"', async () => {
        const approved = anAdminRedemption({ id: 'red-approved', status: 'APPROVED', voucherCode: '****1234' });
        mocks.list.mockResolvedValue(aPage([approved]));
        mocks.get.mockResolvedValue({ ...approved, voucherCode: 'GIFT-ABCD-1234' });
        const user = userEvent.setup();
        renderPage();

        const approvedRow = await row('red-approved');
        expect(approvedRow.getByText('****1234')).toBeInTheDocument();
        expect(approvedRow.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
        await user.click(approvedRow.getByRole('button', { name: 'Show code' }));

        expect(await approvedRow.findByText('GIFT-ABCD-1234')).toBeInTheDocument();
        expect(mocks.get).toHaveBeenCalledWith('red-approved');
        expect(approvedRow.getByRole('button', { name: 'Copy voucher code' })).toBeInTheDocument();
        expect(approvedRow.queryByRole('button', { name: 'Show code' })).not.toBeInTheDocument();
    });

    it('requires a reason for the phone verification override and sends it for the user', async () => {
        const unverified = anAdminRedemption({ id: 'red-phone', userId: 'user-42', phoneVerified: false });
        mocks.list.mockResolvedValue(aPage([unverified]));
        mocks.setPhoneVerification.mockResolvedValue({ userId: 'user-42', phone: '+380*****67', phoneVerified: true });
        const user = userEvent.setup();
        renderPage();

        const phoneRow = await row('red-phone');
        expect(phoneRow.getByText('Phone not verified')).toBeInTheDocument();
        await user.click(phoneRow.getByRole('button', { name: 'Verify phone' }));
        await user.click(dialog().getByRole('button', { name: 'Verify phone' }));
        expect(dialog().getByText('This field is required')).toBeInTheDocument();
        expect(mocks.setPhoneVerification).not.toHaveBeenCalled();

        await user.type(dialog().getByLabelText('How was the number verified?'), 'Called the user back');
        await user.click(dialog().getByRole('button', { name: 'Verify phone' }));

        await waitFor(() => expect(mocks.setPhoneVerification).toHaveBeenCalledWith('user-42', { verified: true, reason: 'Called the user back' }));
        expect(await screen.findByText('Phone marked as verified')).toBeInTheDocument();
        expect(mocks.list).toHaveBeenCalledTimes(2);
    });

    it('highlights debt and recently released points in the user stats', async () => {
        const risky = anAdminRedemption({
            id: 'red-risky',
            userStats: anAdminUserStats({ approvedConversions: 3, reversedConversions: 1, debtPoints: 700, pointsReleasedLast7Days: 3500 }),
        });
        mocks.list.mockResolvedValue(aPage([risky]));
        renderPage();

        const riskyRow = await row('red-risky');
        expect(riskyRow.getByText('Conversions: 3 approved / 1 reversed')).toBeInTheDocument();
        expect(riskyRow.getByText('Reversal rate: 25%')).toBeInTheDocument();
        expect(riskyRow.getByText('Debt: 700 pts')).toHaveAttribute('data-highlight', 'true');
        expect(riskyRow.getByText('Released in last 7 days: 3,500 pts')).toHaveAttribute('data-highlight', 'true');
    });

    it('moves back to the last page when a decision empties a later page', async () => {
        const second = anAdminRedemption({ id: 'red-second', status: 'PENDING' });
        let secondDecided = false;
        mocks.list.mockImplementation(({ page = 0 }) => {
            if (page === 0) return Promise.resolve(aPage([pending], { totalElements: secondDecided ? 20 : 21, totalPages: secondDecided ? 1 : 2 }));
            return Promise.resolve(secondDecided
                ? aPage([], { number: 1, totalElements: 20, totalPages: 1 })
                : aPage([second], { number: 1, totalElements: 21, totalPages: 2 }));
        });
        mocks.reject.mockImplementation(() => {
            secondDecided = true;
            return Promise.resolve({ ...second, status: 'REJECTED' });
        });
        const user = userEvent.setup();
        renderPage();

        await row('red-pending');
        await user.click(screen.getByRole('button', { name: 'Next' }));
        await user.click((await row('red-second')).getByRole('button', { name: 'Reject' }));
        await user.type(dialog().getByLabelText('Rejection reason'), 'Duplicate account');
        await user.click(dialog().getByRole('button', { name: 'Reject' }));

        expect(await screen.findByTestId('redemption-red-pending')).toBeInTheDocument();
        expect(mocks.list).toHaveBeenLastCalledWith({ status: 'PENDING', page: 0, size: 20 });
        expect(screen.queryByText('No redemptions match this filter')).not.toBeInTheDocument();
    });

    it('disables the row decisions while the list reloads and moves focus to the heading once the row is gone', async () => {
        let resolveReload: (value: ReturnType<typeof aPage<typeof pending>>) => void = () => undefined;
        mocks.list
            .mockResolvedValueOnce(aPage([pending]))
            .mockImplementationOnce(() => new Promise(resolve => { resolveReload = resolve; }));
        mocks.reject.mockResolvedValue({ ...pending, status: 'REJECTED' });
        const user = userEvent.setup();
        renderPage();

        await user.click((await row('red-pending')).getByRole('button', { name: 'Reject' }));
        await user.type(dialog().getByLabelText('Rejection reason'), 'Duplicate account');
        await user.click(dialog().getByRole('button', { name: 'Reject' }));

        expect(await screen.findByText('Redemption rejected')).toBeInTheDocument();
        const staleRow = await row('red-pending');
        expect(staleRow.getByRole('button', { name: 'Approve' })).toBeDisabled();
        expect(staleRow.getByRole('button', { name: 'Reject' })).toBeDisabled();

        resolveReload(aPage([]));

        expect(await screen.findByText('No redemptions match this filter')).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 1, name: 'Redemptions' })).toHaveFocus();
    });

    it('shows a retryable error when the list fails to load', async () => {
        mocks.list.mockRejectedValueOnce(new ApiError(403, 'FORBIDDEN', 'raw', null));
        const user = userEvent.setup();
        renderPage();

        expect(await screen.findByText("You don't have access to this action.")).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Retry' }));

        expect(await screen.findByTestId('redemption-red-pending')).toBeInTheDocument();
    });
});
