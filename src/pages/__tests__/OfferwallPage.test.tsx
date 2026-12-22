import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../keycloak', () => ({ default: { authenticated: true } }));
vi.mock('../../api/offerwallService', () => ({
    offerwallService: { getProviders: vi.fn(), getOfferwallUrl: vi.fn() },
}));
vi.mock('../../api/gamificationService', () => ({ gamificationService: { getSummary: vi.fn(), checkIn: vi.fn() } }));

import OfferwallPage from '../OfferwallPage';
import { gamificationService } from '../../api/gamificationService';
import { offerwallService } from '../../api/offerwallService';
import { ApiError } from '../../api/client';
import { aGamificationSummary } from '../../test/builders';

const getProviders = vi.mocked(offerwallService.getProviders);
const getOfferwallUrl = vi.mocked(offerwallService.getOfferwallUrl);

const URL = 'https://web.bitlabs.ai/?uid=abc&token=t&theme=DARK';
const CPX_URL = 'https://offers.cpx-research.com/index.php?app_id=1&ext_user_id=lp-abc&secure_hash=h';
const TWO_PROVIDERS = [{ provider: 'bitlabs', name: 'BitLabs' }, { provider: 'cpxresearch', name: 'CPX Research' }];
const renderPage = () => render(<MemoryRouter><OfferwallPage /></MemoryRouter>);

describe('OfferwallPage', () => {
    beforeEach(() => {
        getProviders.mockReset().mockResolvedValue([{ provider: 'bitlabs', name: 'BitLabs' }]);
        vi.mocked(gamificationService.getSummary).mockReset().mockResolvedValue(aGamificationSummary({ totalBonusRate: 0 }));
        getOfferwallUrl.mockReset().mockResolvedValue({ provider: 'bitlabs', url: URL });
    });

    it('renders a sandboxed iframe that cannot navigate the top window', async () => {
        renderPage();

        const frame = await screen.findByTitle('Offerwall');
        expect(getOfferwallUrl).toHaveBeenCalledWith('bitlabs');
        expect(frame.tagName).toBe('IFRAME');
        expect(frame).toHaveAttribute('src', URL);
        expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer');
        const sandbox = frame.getAttribute('sandbox') ?? '';
        expect(sandbox).toContain('allow-scripts');
        expect(sandbox).toContain('allow-popups-to-escape-sandbox');
        expect(sandbox).not.toContain('allow-top-navigation');
        expect(screen.getByText('Rewards are credited as pending and become available after the hold period.')).toBeInTheDocument();
        expect(screen.getByText(/Points have no cash value/)).toBeInTheDocument();
    });

    it('shows the unavailable state for a non-https URL', async () => {
        getOfferwallUrl.mockResolvedValue({ provider: 'bitlabs', url: 'http://web.bitlabs.ai/?uid=abc' });
        renderPage();

        expect(await screen.findByText('Surveys are temporarily unavailable.')).toBeInTheDocument();
        expect(screen.queryByTitle('Offerwall')).not.toBeInTheDocument();
    });

    it('shows the unavailable state for OFFERWALL_UNAVAILABLE', async () => {
        getOfferwallUrl.mockRejectedValue(new ApiError(404, 'OFFERWALL_UNAVAILABLE', 'raw', null));
        renderPage();

        expect(await screen.findByText('Surveys are temporarily unavailable.')).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('shows the unavailable state when no provider is enabled', async () => {
        getProviders.mockResolvedValue([]);
        renderPage();

        expect(await screen.findByText('Surveys are temporarily unavailable.')).toBeInTheDocument();
        expect(getOfferwallUrl).not.toHaveBeenCalled();
    });

    it('shows no switch while there is only one provider', async () => {
        renderPage();

        await screen.findByTitle('Offerwall');
        expect(screen.queryByRole('group', { name: 'Survey provider' })).not.toBeInTheDocument();
    });

    it('switches between providers and loads a URL only for the chosen one', async () => {
        getProviders.mockResolvedValue(TWO_PROVIDERS);
        getOfferwallUrl.mockImplementation(async provider => ({ provider, url: provider === 'bitlabs' ? URL : CPX_URL }));
        const user = userEvent.setup();
        renderPage();

        expect(await screen.findByTitle('Offerwall')).toHaveAttribute('src', URL);
        expect(getOfferwallUrl.mock.calls).toEqual([['bitlabs']]);
        expect(screen.getByRole('button', { name: 'BitLabs' })).toHaveAttribute('aria-pressed', 'true');

        await user.click(screen.getByRole('button', { name: 'CPX Research' }));

        expect(await screen.findByTitle('Offerwall')).toHaveAttribute('src', CPX_URL);
        expect(screen.getByRole('button', { name: 'CPX Research' })).toHaveAttribute('aria-pressed', 'true');
        expect(getOfferwallUrl.mock.calls).toEqual([['bitlabs'], ['cpxresearch']]);
        expect(getProviders).toHaveBeenCalledTimes(1);
    });

    it('lets the user move on to the other provider when one is unavailable', async () => {
        getProviders.mockResolvedValue(TWO_PROVIDERS);
        getOfferwallUrl.mockImplementation(async provider => {
            if (provider === 'bitlabs') throw new ApiError(404, 'OFFERWALL_UNAVAILABLE', 'raw', null);
            return { provider, url: CPX_URL };
        });
        const user = userEvent.setup();
        renderPage();

        expect(await screen.findByText('Surveys are temporarily unavailable.')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'CPX Research' }));
        expect(await screen.findByTitle('Offerwall')).toHaveAttribute('src', CPX_URL);
    });

    it('shows a retryable error for other failures', async () => {
        getProviders.mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', 'raw', null));
        renderPage();

        expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please try again.');
        expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    });
});
