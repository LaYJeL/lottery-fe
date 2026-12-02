import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../../keycloak', () => ({ default: { authenticated: true, tokenParsed: {} } }));
vi.mock('../../../api/adminConversionService', () => ({ adminConversionService: { list: vi.fn(), review: vi.fn() } }));

import AdminConversionsPage from '../AdminConversionsPage';
import { adminConversionService } from '../../../api/adminConversionService';
import { ApiError } from '../../../api/client';
import { aPage, anAdminConversion } from '../../../test/builders';

const mocks = {
    list: vi.mocked(adminConversionService.list),
    review: vi.mocked(adminConversionService.review),
};

const underReview = anAdminConversion({ id: 'conv-review', status: 'UNDER_REVIEW', reviewReason: 'Payout above cap', releaseAttempts: 0 });
const flagged = anAdminConversion({ id: 'conv-flagged', status: 'APPROVED', reviewRequired: true, reviewReason: 'Reversal after release', releaseAttempts: 3 });
const settled = anAdminConversion({ id: 'conv-settled', status: 'REVERSED', reviewRequired: false });

const renderPage = () => render(<MemoryRouter><AdminConversionsPage /></MemoryRouter>);
const row = async (id: string) => within(await screen.findByTestId(`conversion-${id}`));
const dialog = () => within(screen.getByRole('dialog'));

describe('AdminConversionsPage', () => {
    beforeEach(() => {
        mocks.list.mockReset().mockResolvedValue(aPage([underReview, flagged, settled]));
        mocks.review.mockReset();
    });

    it('loads the review queue (needsReview=true) by default', async () => {
        const user = userEvent.setup();
        renderPage();

        await row('conv-review');
        expect(mocks.list).toHaveBeenCalledWith({ needsReview: true, page: 0, size: 20 });
        await user.selectOptions(screen.getByLabelText('Show'), 'Reversed');

        await waitFor(() => expect(mocks.list).toHaveBeenLastCalledWith({ status: 'REVERSED', page: 0, size: 20 }));
    });

    it('offers only the actions valid for each state', async () => {
        renderPage();

        const reviewRow = await row('conv-review');
        expect(reviewRow.getByRole('button', { name: 'Credit' })).toBeInTheDocument();
        expect(reviewRow.getByRole('button', { name: 'Reject' })).toBeInTheDocument();
        expect(reviewRow.queryByRole('button', { name: 'Apply reversal' })).not.toBeInTheDocument();
        expect(reviewRow.getByText('Payout above cap')).toBeInTheDocument();

        const flaggedRow = await row('conv-flagged');
        expect(flaggedRow.getByRole('button', { name: 'Apply reversal' })).toBeInTheDocument();
        expect(flaggedRow.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
        expect(flaggedRow.queryByRole('button', { name: 'Credit' })).not.toBeInTheDocument();
        expect(flaggedRow.getByText('Review required')).toBeInTheDocument();
        expect(flaggedRow.getByText('3')).toBeInTheDocument();

        expect((await row('conv-settled')).queryAllByRole('button')).toHaveLength(0);
    });

    it('requires a note before sending a review', async () => {
        const user = userEvent.setup();
        renderPage();

        await user.click((await row('conv-review')).getByRole('button', { name: 'Credit' }));
        await user.click(dialog().getByRole('button', { name: 'Credit' }));

        expect(dialog().getByText('This field is required')).toBeInTheDocument();
        expect(mocks.review).not.toHaveBeenCalled();
    });

    it('sends the chosen action with the note and refreshes the list', async () => {
        mocks.review.mockResolvedValue({ ...flagged, reviewRequired: false });
        const user = userEvent.setup();
        renderPage();

        await user.click((await row('conv-flagged')).getByRole('button', { name: 'Apply reversal' }));
        await user.type(dialog().getByLabelText('Note (required)'), 'Network confirmed fraud');
        await user.click(dialog().getByRole('button', { name: 'Apply reversal' }));

        await waitFor(() => expect(mocks.review).toHaveBeenCalledWith('conv-flagged', { action: 'APPLY_REVERSAL', note: 'Network confirmed fraud' }));
        expect(await screen.findByText('Conversion updated')).toBeInTheDocument();
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(mocks.list).toHaveBeenCalledTimes(2);
    });

    it('shows INVALID_CONVERSION_STATE inline and keeps the dialog open', async () => {
        mocks.review.mockRejectedValue(new ApiError(409, 'INVALID_CONVERSION_STATE', 'raw', null));
        const user = userEvent.setup();
        renderPage();

        await user.click((await row('conv-review')).getByRole('button', { name: 'Reject' }));
        await user.type(dialog().getByLabelText('Note (required)'), 'Duplicate');
        await user.click(dialog().getByRole('button', { name: 'Reject' }));

        expect(await dialog().findByRole('alert')).toHaveTextContent("This conversion can't be changed this way.");
        expect(mocks.list).toHaveBeenCalledTimes(1);
    });

    it('shows the empty review queue message', async () => {
        mocks.list.mockResolvedValue(aPage([]));
        renderPage();

        expect(await screen.findByText('Nothing to review')).toBeInTheDocument();
    });
});
