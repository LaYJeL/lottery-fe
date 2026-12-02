import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../../keycloak', () => ({ default: { authenticated: true, tokenParsed: {} } }));
vi.mock('../../../api/adminRedemptionOptionService', () => ({
    adminRedemptionOptionService: { list: vi.fn(), create: vi.fn(), update: vi.fn() },
}));

import { RedemptionOptionFormModal } from '../RedemptionOptionFormModal';
import { adminRedemptionOptionService } from '../../../api/adminRedemptionOptionService';
import { ApiError } from '../../../api/client';
import { anAdminOption } from '../../../test/builders';

const mocks = {
    create: vi.mocked(adminRedemptionOptionService.create),
    update: vi.mocked(adminRedemptionOptionService.update),
};

describe('RedemptionOptionFormModal', () => {
    beforeEach(() => {
        mocks.create.mockReset().mockResolvedValue(anAdminOption());
        mocks.update.mockReset().mockResolvedValue(anAdminOption());
    });

    it('shows the implied points-per-unit rate live and creates the option', async () => {
        const onSaved = vi.fn();
        const user = userEvent.setup();
        render(<RedemptionOptionFormModal isOpen option={null} onClose={vi.fn()} onSaved={onSaved} />);

        await user.type(screen.getByLabelText('Code'), 'gift_card_uah_500');
        await user.type(screen.getByLabelText('Title'), 'Gift card 500 UAH');
        await user.type(screen.getByLabelText('Points cost'), '13000');
        expect(screen.queryByText(/Implied rate/)).not.toBeInTheDocument();
        await user.type(screen.getByLabelText('Face value'), '500');
        expect(screen.getByText('Implied rate: 26 pts per unit')).toBeInTheDocument();

        await user.click(screen.getByLabelText('Active'));
        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
        expect(mocks.create).toHaveBeenCalledWith({
            code: 'GIFT_CARD_UAH_500', title: 'Gift card 500 UAH', description: null, pointsCost: 13000, faceValue: 500,
            faceCurrency: 'UAH', imageUrl: null, active: true, sortOrder: 0,
        });
    });

    it('validates required fields and https image URLs on the client', async () => {
        const user = userEvent.setup();
        render(<RedemptionOptionFormModal isOpen option={null} onClose={vi.fn()} onSaved={vi.fn()} />);

        await user.type(screen.getByLabelText('Code'), 'x');
        await user.type(screen.getByLabelText('Image URL'), 'http://cdn.example.com/card.png');
        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(screen.getByText('Enter a URL that starts with https://')).toBeInTheDocument();
        expect(screen.getByText('Use 2–64 capital letters, digits or underscores')).toBeInTheDocument();
        expect(screen.getAllByText('This field is required')).toHaveLength(3);
        expect(mocks.create).not.toHaveBeenCalled();
    });

    it('keeps the code immutable when editing and shows the price floor', async () => {
        const option = anAdminOption({ id: 'opt-1', code: 'GIFT_CARD_UAH_500', pointsCost: 13000, faceValue: 500, minPointsCost: 11875 });
        const onSaved = vi.fn();
        const user = userEvent.setup();
        render(<RedemptionOptionFormModal isOpen option={option} onClose={vi.fn()} onSaved={onSaved} />);

        expect(screen.getByLabelText('Code')).toBeDisabled();
        expect(screen.getByText('Implied rate: 26 pts per unit · Minimum: 11,875 pts')).toBeInTheDocument();
        await user.clear(screen.getByLabelText('Points cost'));
        await user.type(screen.getByLabelText('Points cost'), '12500');
        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
        expect(mocks.update).toHaveBeenCalledWith('opt-1', expect.objectContaining({ code: 'GIFT_CARD_UAH_500', pointsCost: 12500 }));
    });

    it('shows the server price-floor error inline', async () => {
        mocks.update.mockRejectedValue(new ApiError(400, 'VALIDATION_FAILED', 'points cost below the face-value floor', null));
        const user = userEvent.setup();
        render(<RedemptionOptionFormModal isOpen option={anAdminOption({ pointsCost: 1300 })} onClose={vi.fn()} onSaved={vi.fn()} />);

        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Please check the form fields: points cost below the face-value floor');
    });
});
