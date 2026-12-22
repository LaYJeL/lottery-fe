import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../keycloak', () => ({ default: { authenticated: true } }));
vi.mock('../../api/offerService', () => ({
    offerService: { listOffers: vi.fn(), clickOffer: vi.fn() },
}));
vi.mock('../../api/gamificationService', () => ({ gamificationService: { getSummary: vi.fn(), checkIn: vi.fn() } }));

import OffersPage from '../OffersPage';
import { gamificationService } from '../../api/gamificationService';
import { offerService } from '../../api/offerService';
import { ApiError } from '../../api/client';
import { aGamificationSummary, aPage, anOffer } from '../../test/builders';

const listOffers = vi.mocked(offerService.listOffers);
const clickOffer = vi.mocked(offerService.clickOffer);

interface FakePopup {
    opener: unknown;
    location: { href: string };
    close: ReturnType<typeof vi.fn>;
}

const makePopup = (): FakePopup => ({ opener: {}, location: { href: 'about:blank' }, close: vi.fn() });

const renderPage = () => render(<MemoryRouter><OffersPage /></MemoryRouter>);

describe('OffersPage', () => {
    const offer = anOffer({ id: 'offer-1', title: 'Try the banking app', rewardPoints: 1500 });

    beforeEach(() => {
        listOffers.mockReset().mockResolvedValue(aPage([offer]));
        clickOffer.mockReset();
        vi.mocked(gamificationService.getSummary).mockReset().mockResolvedValue(aGamificationSummary({ totalBonusRate: 0 }));
    });
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('renders offers with formatted rewards', async () => {
        renderPage();
        expect(await screen.findByRole('heading', { name: 'Try the banking app' })).toBeInTheDocument();
        expect(screen.getByText('+1,500 pts')).toBeInTheDocument();
        expect(listOffers).toHaveBeenCalledWith(0, 20);
    });

    it('tells the user about their bonus', async () => {
        vi.mocked(gamificationService.getSummary).mockResolvedValue(aGamificationSummary({ totalBonusRate: 0.04 }));
        renderPage();
        expect(await screen.findByText('Your bonus is +4%. It is added on top of the reward shown.')).toBeInTheDocument();
    });

    it('shows the offers without a bonus note when there is no bonus or it cannot be loaded', async () => {
        vi.mocked(gamificationService.getSummary).mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', 'raw', null));
        renderPage();
        expect(await screen.findByRole('heading', { name: 'Try the banking app' })).toBeInTheDocument();
        expect(screen.queryByText(/Your bonus/)).not.toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('opens a tab synchronously, records the click and points the tab at the redirect URL', async () => {
        const popup = makePopup();
        const openSpy = vi.spyOn(window, 'open').mockReturnValue(popup as unknown as Window);
        let resolveClick: (value: { clickId: string; redirectUrl: string }) => void = () => {};
        clickOffer.mockReturnValue(new Promise(resolve => { resolveClick = resolve; }));
        const user = userEvent.setup();
        renderPage();

        await user.click(await screen.findByRole('button', { name: 'Start' }));

        expect(openSpy).toHaveBeenCalledWith('about:blank', '_blank');
        expect(clickOffer).toHaveBeenCalledWith('offer-1');
        expect(screen.getByRole('button', { name: /Opening/ })).toBeDisabled();

        resolveClick({ clickId: 'c-1', redirectUrl: 'https://track.example.com/c?sub=c-1' });

        await waitFor(() => expect(popup.location.href).toBe('https://track.example.com/c?sub=c-1'));
        expect(popup.opener).toBeNull();
        expect(popup.close).not.toHaveBeenCalled();
    });

    it('closes the tab and shows an error for a non-https redirect URL', async () => {
        const popup = makePopup();
        vi.spyOn(window, 'open').mockReturnValue(popup as unknown as Window);
        clickOffer.mockResolvedValue({ clickId: 'c-1', redirectUrl: 'javascript:alert(1)' });
        const user = userEvent.setup();
        renderPage();

        await user.click(await screen.findByRole('button', { name: 'Start' }));

        expect(await screen.findByText('This offer link is invalid. Please try another offer.')).toBeInTheDocument();
        expect(popup.close).toHaveBeenCalled();
        expect(popup.location.href).toBe('about:blank');
    });

    it('closes the tab and shows the translated API error', async () => {
        const popup = makePopup();
        vi.spyOn(window, 'open').mockReturnValue(popup as unknown as Window);
        clickOffer.mockRejectedValue(new ApiError(400, 'OFFER_NOT_AVAILABLE', 'raw', null));
        const user = userEvent.setup();
        renderPage();

        await user.click(await screen.findByRole('button', { name: 'Start' }));

        expect(await screen.findByText('This offer is not available for you.')).toBeInTheDocument();
        expect(popup.close).toHaveBeenCalled();
    });

    it('shows a modal with the offer link when the popup is blocked', async () => {
        vi.spyOn(window, 'open').mockReturnValue(null);
        clickOffer.mockResolvedValue({ clickId: 'c-1', redirectUrl: 'https://track.example.com/c?sub=c-1' });
        const user = userEvent.setup();
        renderPage();

        await user.click(await screen.findByRole('button', { name: 'Start' }));

        const dialog = await screen.findByRole('dialog');
        expect(within(dialog).getByText('Your browser blocked the new tab. Open the offer:')).toBeInTheDocument();
        const link = within(dialog).getByRole('link', { name: 'Open offer' });
        expect(link).toHaveAttribute('href', 'https://track.example.com/c?sub=c-1');
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('shows the empty state', async () => {
        listOffers.mockResolvedValue(aPage([]));
        renderPage();
        expect(await screen.findByText('No offers available right now')).toBeInTheDocument();
    });

    it('shows a load error with retry', async () => {
        listOffers.mockRejectedValueOnce(new ApiError(500, 'INTERNAL_ERROR', 'boom', null));
        const user = userEvent.setup();
        renderPage();

        expect(await screen.findByText('Something went wrong. Please try again.')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Retry' }));
        expect(await screen.findByRole('heading', { name: 'Try the banking app' })).toBeInTheDocument();
    });
});
