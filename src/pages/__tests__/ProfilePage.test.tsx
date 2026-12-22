import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const kc = vi.hoisted(() => ({ authenticated: true }));
vi.mock('../../keycloak', () => ({ default: { authenticated: true } }));
vi.mock('@react-keycloak/web', () => ({ useKeycloak: () => ({ keycloak: kc, initialized: true }) }));
vi.mock('../../api/userService', () => ({ userService: { getProfile: vi.fn(), updateProfile: vi.fn(), updateEmail: vi.fn() } }));
vi.mock('../../api/gamificationService', () => ({ gamificationService: { getSummary: vi.fn(), checkIn: vi.fn() } }));

import ProfilePage from '../ProfilePage';
import { ApiError } from '../../api/client';
import { gamificationService } from '../../api/gamificationService';
import { userService } from '../../api/userService';
import { aGamificationSummary, aUserProfile } from '../../test/builders';

const getProfile = vi.mocked(userService.getProfile);

describe('ProfilePage', () => {
    beforeEach(() => {
        vi.mocked(gamificationService.getSummary).mockResolvedValue(aGamificationSummary());
        getProfile.mockReset().mockResolvedValue(aUserProfile({ birthDate: '1990-05-01', emailNotifications: true }));
        vi.mocked(userService.updateProfile).mockReset().mockResolvedValue(undefined);
        vi.mocked(userService.updateEmail).mockReset();
    });

    it('shows the account data and only the steps that are still open', async () => {
        render(<ProfilePage />);
        expect(await screen.findByRole('heading', { name: 'Olena Koval' })).toBeInTheDocument();
        expect(screen.getByText('May 1, 1990')).toBeInTheDocument();
        expect(screen.getByText('Ukraine')).toBeInTheDocument();
        expect(screen.getByText('Verify your phone number')).toBeInTheDocument();
        expect(screen.queryByText('Add your first name')).not.toBeInTheDocument();
        expect(screen.queryByText('Identity verification')).not.toBeInTheDocument();
        expect(await screen.findByRole('heading', { name: 'Silver level' })).toBeInTheDocument();
    });

    it('turns e-mail notifications off with a switch', async () => {
        const user = userEvent.setup();
        render(<ProfilePage />);
        const toggle = await screen.findByRole('switch', { name: 'Email notifications' });
        expect(toggle).toBeChecked();
        await user.click(toggle);
        expect(userService.updateProfile).toHaveBeenCalledWith({ emailNotifications: false });
    });

    it('shows why the e-mail was not changed', async () => {
        vi.mocked(userService.updateEmail).mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', 'raw', null));
        const user = userEvent.setup();
        render(<ProfilePage />);
        await user.click(await screen.findByRole('button', { name: 'Edit email' }));
        const input = screen.getByRole('textbox', { name: 'Email' });
        await user.clear(input);
        await user.type(input, 'new@example.com{Enter}');
        expect(userService.updateEmail).toHaveBeenCalledWith('new@example.com');
        expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please try again.');
    });

    it('offers a retry when the profile does not load', async () => {
        getProfile.mockReset().mockRejectedValueOnce(new ApiError(500, 'INTERNAL_ERROR', 'raw', null)).mockResolvedValue(aUserProfile());
        const user = userEvent.setup();
        render(<ProfilePage />);
        await user.click(await screen.findByRole('button', { name: 'Retry' }));
        await waitFor(() => expect(screen.getByRole('heading', { name: 'Olena Koval' })).toBeInTheDocument());
    });
});
