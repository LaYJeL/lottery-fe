import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../../keycloak', () => ({ default: { authenticated: true, tokenParsed: {} } }));
vi.mock('../../../api/adminRedemptionOptionService', () => ({
    adminRedemptionOptionService: { list: vi.fn(), create: vi.fn(), update: vi.fn() },
}));

import AdminRedemptionOptionsPage from '../AdminRedemptionOptionsPage';
import { adminRedemptionOptionService } from '../../../api/adminRedemptionOptionService';
import { anAdminOption } from '../../../test/builders';

const mocks = {
    list: vi.mocked(adminRedemptionOptionService.list),
    create: vi.mocked(adminRedemptionOptionService.create),
};

const renderPage = () => render(<MemoryRouter><AdminRedemptionOptionsPage /></MemoryRouter>);

describe('AdminRedemptionOptionsPage', () => {
    beforeEach(() => {
        mocks.list.mockReset().mockResolvedValue([
            anAdminOption({ code: 'GIFT_CARD_UAH_500', title: 'Gift card 500 UAH', impliedPointsPerUnit: 26, active: true }),
            anAdminOption({ code: 'GIFT_CARD_UAH_100', title: 'Gift card 100 UAH', impliedPointsPerUnit: 27.5, active: false }),
        ]);
        mocks.create.mockReset().mockResolvedValue(anAdminOption());
    });

    it('lists all options with the implied rate and active state', async () => {
        renderPage();

        const active = within(await screen.findByTestId('option-row-GIFT_CARD_UAH_500'));
        expect(active.getByText('26')).toBeInTheDocument();
        expect(active.getByText('Active')).toBeInTheDocument();
        const inactive = within(screen.getByTestId('option-row-GIFT_CARD_UAH_100'));
        expect(inactive.getByText('27.5')).toBeInTheDocument();
        expect(inactive.getByText('Inactive')).toBeInTheDocument();
    });

    it('creates an option from the dialog and refreshes the list', async () => {
        const user = userEvent.setup();
        renderPage();

        await user.click(await screen.findByRole('button', { name: 'New reward' }));
        const dialog = within(screen.getByRole('dialog'));
        await user.type(dialog.getByLabelText('Code'), 'GIFT_CARD_UAH_1000');
        await user.type(dialog.getByLabelText('Title'), 'Gift card 1000 UAH');
        await user.type(dialog.getByLabelText('Points cost'), '26000');
        await user.type(dialog.getByLabelText('Face value'), '1000');
        await user.click(dialog.getByRole('button', { name: 'Save' }));

        await waitFor(() => expect(mocks.create).toHaveBeenCalledTimes(1));
        expect(await screen.findByText('Reward saved')).toBeInTheDocument();
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(mocks.list).toHaveBeenCalledTimes(2);
    });
});
