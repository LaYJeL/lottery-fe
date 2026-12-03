import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../../keycloak', () => ({ default: { authenticated: true, tokenParsed: {} } }));
vi.mock('../../../api/adminNetworkService', () => ({ adminNetworkService: { list: vi.fn(), create: vi.fn(), update: vi.fn() } }));

import AdminNetworksPage from '../AdminNetworksPage';
import { adminNetworkService } from '../../../api/adminNetworkService';
import { anAdminNetwork } from '../../../test/builders';

const mocks = {
    list: vi.mocked(adminNetworkService.list),
    update: vi.mocked(adminNetworkService.update),
};

const generic = anAdminNetwork({ code: 'admitad', name: 'Admitad', postbackMode: 'QUARANTINE', platformMargin: 0.141 });
const bitlabs = anAdminNetwork({
    code: 'bitlabs', name: 'BitLabs', adapterType: 'BITLABS', secretConfigured: false, postbackConfig: null, postbackUrlExample: null,
    postbackUrl: 'https://api.example.com/api/public/postback/bitlabs',
});

const renderPage = () => render(<MemoryRouter><AdminNetworksPage /></MemoryRouter>);

describe('AdminNetworksPage', () => {
    beforeEach(() => {
        mocks.list.mockReset().mockResolvedValue([generic, bitlabs]);
        mocks.update.mockReset().mockResolvedValue(generic);
    });

    it('shows mode, margin, reversal rate, secret status and copyable postback URLs', async () => {
        renderPage();

        const genericRow = within(await screen.findByTestId('network-admitad'));
        expect(genericRow.getByText('Quarantine (review all credits)')).toBeInTheDocument();
        expect(genericRow.getByText('Margin: 14.1%')).toBeInTheDocument();
        expect(genericRow.getByText('2.2%')).toBeInTheDocument();
        expect(genericRow.getByText('Secret configured')).toBeInTheDocument();
        expect(genericRow.getByRole('button', { name: 'Copy postback URL' })).toBeInTheDocument();
        expect(genericRow.getByRole('button', { name: 'Copy postback URL template' })).toBeInTheDocument();

        const bitlabsRow = within(screen.getByTestId('network-bitlabs'));
        expect(bitlabsRow.getByText('Secret missing')).toBeInTheDocument();
        expect(bitlabsRow.getByText('https://api.example.com/api/public/postback/bitlabs')).toBeInTheDocument();
        expect(bitlabsRow.queryByRole('button', { name: 'Copy postback URL template' })).not.toBeInTheDocument();
    });

    it('saves an edited network, shows a toast and refreshes the list', async () => {
        const user = userEvent.setup();
        renderPage();

        await user.click(within(await screen.findByTestId('network-admitad')).getByRole('button', { name: 'Edit Admitad' }));
        const dialog = within(screen.getByRole('dialog'));
        expect(dialog.getByLabelText('Platform margin (%)')).toHaveValue(14.1);
        await user.click(dialog.getByRole('button', { name: 'Save' }));

        await waitFor(() => expect(mocks.update).toHaveBeenCalledWith(generic.id, expect.objectContaining({ platformMargin: 0.141 })));
        expect(await screen.findByText('Network saved')).toBeInTheDocument();
        expect(mocks.list).toHaveBeenCalledTimes(2);
    });
});
