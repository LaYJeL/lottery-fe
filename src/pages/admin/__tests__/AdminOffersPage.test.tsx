import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../../keycloak', () => ({ default: { authenticated: true, tokenParsed: {} } }));
vi.mock('../../../api/adminNetworkService', () => ({ adminNetworkService: { list: vi.fn(), create: vi.fn(), update: vi.fn() } }));
vi.mock('../../../api/adminOfferService', () => ({ adminOfferService: { list: vi.fn(), create: vi.fn(), update: vi.fn() } }));

import AdminOffersPage from '../AdminOffersPage';
import { adminNetworkService } from '../../../api/adminNetworkService';
import { adminOfferService } from '../../../api/adminOfferService';
import { ApiError } from '../../../api/client';
import { aPage, anAdminNetwork, anAdminOffer } from '../../../test/builders';

const mocks = {
    networks: vi.mocked(adminNetworkService.list),
    list: vi.mocked(adminOfferService.list),
    create: vi.mocked(adminOfferService.create),
    update: vi.mocked(adminOfferService.update),
};

const admitad = anAdminNetwork({ id: 'net-admitad', code: 'admitad', name: 'Admitad', adapterType: 'GENERIC' });
const bitlabs = anAdminNetwork({ id: 'net-bitlabs', code: 'bitlabs', name: 'BitLabs', adapterType: 'BITLABS', postbackConfig: null });
const offer = anAdminOffer({ id: 'offer-1', externalId: 'EXT-1', networkId: 'net-admitad', title: 'Install app', rewardPoints: 1500, maxRewardPoints: 1750 });

const renderPage = () => render(<MemoryRouter><AdminOffersPage /></MemoryRouter>);
const dialog = () => within(screen.getByRole('dialog'));
// user-event treats `{` and `[` as key descriptors; doubling them types the literal character.
const literal = (value: string) => value.replace(/[{[]/g, '$&$&');
const typeIn = async (user: UserEvent, label: string, value: string) => {
    const field = dialog().getByLabelText(label);
    await user.clear(field);
    await user.type(field, literal(value));
};
const fillNewOffer = async (user: UserEvent, trackingUrl: string, rewardPoints: string) => {
    await typeIn(user, 'External id', 'EXT-2');
    await typeIn(user, 'Title', 'Sign up');
    await typeIn(user, 'Tracking URL template (must contain {click_id})', trackingUrl);
    await typeIn(user, 'Payout', '2.5');
    await typeIn(user, 'Reward points', rewardPoints);
};

describe('AdminOffersPage', () => {
    beforeEach(() => {
        mocks.networks.mockReset().mockResolvedValue([admitad, bitlabs]);
        mocks.list.mockReset().mockResolvedValue(aPage([offer]));
        mocks.create.mockReset().mockResolvedValue(anAdminOffer({ maxRewardPoints: 1750 }));
        mocks.update.mockReset().mockResolvedValue(offer);
    });

    it('filters by GENERIC networks only', async () => {
        const user = userEvent.setup();
        renderPage();

        expect(await screen.findByTestId('offer-EXT-1')).toBeInTheDocument();
        const filter = screen.getByLabelText('Network');
        await waitFor(() => expect(within(filter).getByRole('option', { name: 'Admitad (admitad)' })).toBeInTheDocument());
        expect(within(filter).queryByRole('option', { name: 'BitLabs (bitlabs)' })).not.toBeInTheDocument();

        await user.selectOptions(filter, 'Admitad (admitad)');
        await waitFor(() => expect(mocks.list).toHaveBeenLastCalledWith({ networkId: 'net-admitad', page: 0, size: 20 }));
    });

    it('checks the tracking URL and reward points on the client', async () => {
        const user = userEvent.setup();
        renderPage();

        await user.click(await screen.findByRole('button', { name: 'New offer' }));
        await user.selectOptions(dialog().getByLabelText('Network'), 'Admitad (admitad)');
        await fillNewOffer(user, 'http://track.example.com/c?subid={click_id}', '0');
        await user.click(dialog().getByRole('button', { name: 'Save' }));

        expect(dialog().getByText('Enter a URL that starts with https://')).toBeInTheDocument();
        expect(dialog().getByText('Enter a number of at least 1')).toBeInTheDocument();

        await typeIn(user, 'Tracking URL template (must contain {click_id})', 'https://track.example.com/c');
        await user.click(dialog().getByRole('button', { name: 'Save' }));
        expect(dialog().getByText('The URL must contain {click_id}')).toBeInTheDocument();
        expect(mocks.create).not.toHaveBeenCalled();
    });

    it('creates an offer and shows the max allowed reward returned by the API', async () => {
        const user = userEvent.setup();
        renderPage();

        await user.click(await screen.findByRole('button', { name: 'New offer' }));
        await user.selectOptions(dialog().getByLabelText('Network'), 'Admitad (admitad)');
        await fillNewOffer(user, 'https://track.example.com/c?subid={click_id}', '1500');
        await typeIn(user, 'Countries (comma-separated, empty = all)', 'ua, pl');
        await user.click(dialog().getByRole('button', { name: 'Save' }));

        await waitFor(() => expect(mocks.create).toHaveBeenCalledWith({
            networkId: 'net-admitad', externalId: 'EXT-2', title: 'Sign up', description: null, imageUrl: null,
            trackingUrlTemplate: 'https://track.example.com/c?subid={click_id}', payout: 2.5, rewardPoints: 1500,
            maxConversionsPerClick: 1, maxConversionsPerUser: null, countryCodes: ['UA', 'PL'], active: true, sortOrder: 0,
        }));
        expect(await screen.findByText('Offer saved. Max allowed reward: 1,750 pts')).toBeInTheDocument();
        expect(mocks.list).toHaveBeenCalledTimes(2);
    });

    it('edits an offer with immutable network and external id', async () => {
        const user = userEvent.setup();
        renderPage();

        await user.click(within(await screen.findByTestId('offer-EXT-1')).getByRole('button', { name: 'Edit Install app' }));
        expect(dialog().getByLabelText('Network')).toBeDisabled();
        expect(dialog().getByLabelText('External id')).toBeDisabled();
        expect(dialog().getByText('Max allowed: 1,750 pts')).toBeInTheDocument();
        await typeIn(user, 'Max conversions per user (empty = unlimited)', '3');
        await user.click(dialog().getByRole('button', { name: 'Save' }));

        await waitFor(() => expect(mocks.update).toHaveBeenCalledWith('offer-1', expect.objectContaining({ maxConversionsPerUser: 3, rewardPoints: 1500 })));
        expect(mocks.update.mock.calls[0][1]).not.toHaveProperty('networkId');
    });

    it('shows server errors inline', async () => {
        mocks.create.mockRejectedValue(new ApiError(409, 'OFFER_ALREADY_EXISTS', 'raw', null));
        const user = userEvent.setup();
        renderPage();

        await user.click(await screen.findByRole('button', { name: 'New offer' }));
        await user.selectOptions(dialog().getByLabelText('Network'), 'Admitad (admitad)');
        await fillNewOffer(user, 'https://track.example.com/c?subid={click_id}', '1500');
        await user.click(dialog().getByRole('button', { name: 'Save' }));

        expect(await dialog().findByRole('alert')).toHaveTextContent('An offer with this external id already exists for the network.');
    });

    it('disables creating offers when there is no GENERIC network', async () => {
        mocks.networks.mockResolvedValue([bitlabs]);
        renderPage();

        expect(await screen.findByText('Create a GENERIC network first to add offers.')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'New offer' })).toBeDisabled();
    });
});
