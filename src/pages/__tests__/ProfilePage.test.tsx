import { afterEach, describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const kc = vi.hoisted(() => ({ authenticated: true }));
vi.mock('../../keycloak', () => ({ default: { authenticated: true } }));
vi.mock('@react-keycloak/web', () => ({ useKeycloak: () => ({ keycloak: kc, initialized: true }) }));
vi.mock('../../api/userService', () => ({
    userService: {
        getProfile: vi.fn(), updateProfile: vi.fn(), updateEmail: vi.fn(), sendPhoneVerification: vi.fn(), confirmPhoneVerification: vi.fn(),
    },
}));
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

describe('ProfilePage phone verification', () => {
    const PHONE = '+380501234567';
    const profile = (phoneNumber: string, phoneVerified: boolean) => aUserProfile({
        phoneNumber, onboardingStatus: { ...aUserProfile().onboardingStatus!, phonePresent: true, phoneVerified },
    });
    const openModal = async () => {
        const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
        render(<ProfilePage />);
        await user.click(await screen.findByRole('button', { name: 'Edit Profile' }));
        return user;
    };

    beforeEach(() => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        vi.mocked(gamificationService.getSummary).mockResolvedValue(aGamificationSummary());
        getProfile.mockReset().mockResolvedValue(profile(PHONE, false));
        vi.mocked(userService.updateProfile).mockReset().mockResolvedValue(undefined);
        vi.mocked(userService.sendPhoneVerification).mockReset().mockResolvedValue(undefined);
        vi.mocked(userService.confirmPhoneVerification).mockReset().mockResolvedValue(undefined);
    });
    afterEach(() => { vi.useRealTimers(); });

    it('confirms the code with Enter without saving the profile form', async () => {
        const user = await openModal();
        await user.click(screen.getByRole('button', { name: 'Verify' }));

        expect(await screen.findByText(`We sent a 6-digit code to ${PHONE}.`)).toBeInTheDocument();
        const code = screen.getByLabelText('Verification code');
        expect(code).toHaveFocus();
        await user.type(code, '12-34{Enter}');
        expect(code).toHaveValue('1234');
        expect(userService.confirmPhoneVerification).not.toHaveBeenCalled();

        getProfile.mockResolvedValue(profile(PHONE, true));
        await user.type(code, '56{Enter}');

        expect(await screen.findByText('Number confirmed')).toBeInTheDocument();
        expect(userService.confirmPhoneVerification).toHaveBeenCalledWith('123456');
        expect(userService.updateProfile).not.toHaveBeenCalled();
        expect(screen.queryByLabelText('Verification code')).not.toBeInTheDocument();
    });

    it('allows another SMS only after a minute', async () => {
        const user = await openModal();
        await user.click(screen.getByRole('button', { name: 'Verify' }));

        expect(await screen.findByRole('button', { name: /Send again in \d+ s/ })).toBeDisabled();
        act(() => { vi.advanceTimersByTime(61_000); });
        await user.click(screen.getByRole('button', { name: 'Send again' }));

        expect(userService.sendPhoneVerification).toHaveBeenCalledTimes(2);
        expect(await screen.findByRole('button', { name: /Send again in \d+ s/ })).toBeDisabled();
    });

    it('says why the SMS was not sent and lets the user try again', async () => {
        vi.mocked(userService.sendPhoneVerification).mockRejectedValue(new ApiError(502, 'SMS_DELIVERY_FAILED', 'raw', null));
        const user = await openModal();
        await user.click(screen.getByRole('button', { name: 'Verify' }));

        expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't send the SMS.");
        expect(screen.getByRole('button', { name: 'Verify' })).toBeEnabled();
        expect(screen.queryByLabelText('Verification code')).not.toBeInTheDocument();
    });

    it('asks to save an edited number before confirming it', async () => {
        const user = await openModal();
        await user.click(screen.getByRole('button', { name: 'Verify' }));
        await screen.findByLabelText('Verification code');

        const phone = screen.getByLabelText('Phone number');
        await user.clear(phone);
        await user.type(phone, '+380671112233');
        expect(screen.getByText(/Save the new number first/)).toBeInTheDocument();
        expect(screen.queryByLabelText('Verification code')).not.toBeInTheDocument();

        getProfile.mockResolvedValue(profile('+380671112233', false));
        await user.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

        // The code sent to the previous number is no longer asked for.
        await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
        expect(screen.getByRole('button', { name: 'Verify' })).toBeInTheDocument();
        expect(screen.queryByLabelText('Verification code')).not.toBeInTheDocument();
    });
});
