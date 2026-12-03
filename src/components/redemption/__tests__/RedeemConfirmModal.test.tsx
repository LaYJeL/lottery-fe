import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

const kc = vi.hoisted(() => ({
    authenticated: true,
    token: 't',
    tokenParsed: { auth_time: 0 } as { auth_time?: number },
    updateToken: vi.fn(),
    login: vi.fn(),
}));
vi.mock('../../../keycloak', () => ({ default: kc }));

import { RedeemConfirmModal } from '../RedeemConfirmModal';
import { anOption, aRedemption } from '../../../test/builders';
import { maintenanceEvent } from '../../../utils/maintenanceEvent';

const fetchMock = vi.fn();
const option = anOption({ id: 'opt-1', title: 'Gift card 500 UAH', pointsCost: 13000 });

const json = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const errorBody = (status: number, error: string) => json(status, { timestamp: 'x', status, error, message: 'raw', path: '/api/v1/redemptions' });
const sentKeys = () => fetchMock.mock.calls.map(([, init]) => (init as RequestInit & { headers: Record<string, string> }).headers['X-Idempotency-Key']);

describe('RedeemConfirmModal', () => {
    beforeEach(() => {
        fetchMock.mockReset();
        vi.stubGlobal('fetch', fetchMock);
        kc.tokenParsed = { auth_time: Math.floor(Date.now() / 1000) };
        kc.updateToken.mockReset().mockResolvedValue(true);
        kc.login.mockReset();
    });
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('shows cost and remaining balance and sends X-Idempotency-Key', async () => {
        fetchMock.mockResolvedValue(json(201, aRedemption({ optionId: 'opt-1' })));
        const onSuccess = vi.fn();
        const user = userEvent.setup();
        render(<RedeemConfirmModal option={option} available={20000} onClose={vi.fn()} onSuccess={onSuccess} />);

        expect(screen.getByText('Redeem Gift card 500 UAH for 13,000 pts?')).toBeInTheDocument();
        expect(screen.getByText('Remaining after redemption: 7,000 pts')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Redeem' }));

        await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
        const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
        expect(url).toBe('/api/v1/redemptions');
        expect(init.method).toBe('POST');
        expect(JSON.parse(init.body as string)).toEqual({ optionId: 'opt-1' });
        expect(sentKeys()[0]).toMatch(/^[0-9a-f-]{36}$/);
    });

    it('reuses the same key when retrying after a network error', async () => {
        // Chrome/Edge reject a dropped connection with this exact message; it must not switch to the
        // maintenance page (which would unmount the modal and lose the key).
        const maintenance = vi.fn();
        const unsubscribe = maintenanceEvent.subscribe(maintenance);
        fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValueOnce(json(201, aRedemption()));
        const onSuccess = vi.fn();
        const user = userEvent.setup();
        render(<RedeemConfirmModal option={option} available={20000} onClose={vi.fn()} onSuccess={onSuccess} />);

        await user.click(screen.getByRole('button', { name: 'Redeem' }));
        expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please try again.');
        await user.click(screen.getByRole('button', { name: 'Redeem' }));

        await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
        const keys = sentKeys();
        expect(keys).toHaveLength(2);
        expect(keys[1]).toBe(keys[0]);
        expect(maintenance).not.toHaveBeenCalled();
        unsubscribe();
    });

    it('uses a new key for the next submission after a success', async () => {
        fetchMock.mockImplementation(() => Promise.resolve(json(201, aRedemption())));
        const onSuccess = vi.fn();
        const user = userEvent.setup();
        const { rerender } = render(<RedeemConfirmModal option={option} available={40000} onClose={vi.fn()} onSuccess={onSuccess} />);

        await user.click(screen.getByRole('button', { name: 'Redeem' }));
        await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
        // Parent closes the modal after success, then the user opens it again.
        rerender(<RedeemConfirmModal option={null} available={27000} onClose={vi.fn()} onSuccess={onSuccess} />);
        rerender(<RedeemConfirmModal option={option} available={27000} onClose={vi.fn()} onSuccess={onSuccess} />);
        await user.click(screen.getByRole('button', { name: 'Redeem' }));

        await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(2));
        const keys = sentKeys();
        expect(keys[1]).not.toBe(keys[0]);
    });

    it('cannot be dismissed while the POST is in flight, so a failure is still shown', async () => {
        let answer: (response: Response) => void = () => {};
        fetchMock.mockReturnValue(new Promise<Response>(resolve => { answer = resolve; }));
        const onClose = vi.fn();
        const onSuccess = vi.fn();
        function Page() {
            const [open, setOpen] = useState(true);
            const close = () => { onClose(); setOpen(false); };
            return <RedeemConfirmModal option={open ? option : null} available={20000} onClose={close} onSuccess={onSuccess} />;
        }
        const user = userEvent.setup();
        render(<Page />);

        await user.click(screen.getByRole('button', { name: 'Redeem' }));
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
        const closeButton = screen.getByRole('button', { name: 'Close' });
        expect(closeButton).toBeDisabled();
        await user.keyboard('{Escape}');
        await user.click(screen.getByRole('dialog').parentElement!);
        await user.click(closeButton);
        expect(onClose).not.toHaveBeenCalled();

        answer(errorBody(400, 'INSUFFICIENT_POINTS'));

        expect(await screen.findByRole('alert')).toHaveTextContent("You don't have enough available points.");
        expect(onSuccess).not.toHaveBeenCalled();
        // Once the request has settled the dialog closes normally again.
        expect(screen.getByRole('button', { name: 'Close' })).toBeEnabled();
        await user.keyboard('{Escape}');
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('shows INSUFFICIENT_POINTS inline', async () => {
        fetchMock.mockResolvedValue(errorBody(400, 'INSUFFICIENT_POINTS'));
        const onSuccess = vi.fn();
        const user = userEvent.setup();
        render(<RedeemConfirmModal option={option} available={20000} onClose={vi.fn()} onSuccess={onSuccess} />);

        await user.click(screen.getByRole('button', { name: 'Redeem' }));

        expect(await screen.findByRole('alert')).toHaveTextContent("You don't have enough available points.");
        expect(onSuccess).not.toHaveBeenCalled();
    });

    it('shows the re-auth block instead of submit when auth_time is stale', async () => {
        kc.tokenParsed = { auth_time: Math.floor(Date.now() / 1000) - 3600 };
        const user = userEvent.setup();
        render(<RedeemConfirmModal option={option} available={20000} onClose={vi.fn()} onSuccess={vi.fn()} />);

        expect(screen.getByText('For your security, please sign in again before redeeming.')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Redeem' })).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Sign in again' }));

        expect(kc.login).toHaveBeenCalledWith(expect.objectContaining({ prompt: 'login' }));
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('switches to the re-auth block when the API answers REAUTH_REQUIRED', async () => {
        fetchMock.mockResolvedValue(errorBody(403, 'REAUTH_REQUIRED'));
        const user = userEvent.setup();
        render(<RedeemConfirmModal option={option} available={20000} onClose={vi.fn()} onSuccess={vi.fn()} />);

        await user.click(screen.getByRole('button', { name: 'Redeem' }));

        expect(await screen.findByRole('button', { name: 'Sign in again' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Redeem' })).not.toBeInTheDocument();
    });
});
