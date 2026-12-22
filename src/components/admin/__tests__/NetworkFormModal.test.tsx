import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';

vi.mock('../../../keycloak', () => ({ default: { authenticated: true, tokenParsed: {} } }));
vi.mock('../../../api/adminNetworkService', () => ({ adminNetworkService: { list: vi.fn(), create: vi.fn(), update: vi.fn() } }));

import { NetworkFormModal } from '../NetworkFormModal';
import { adminNetworkService } from '../../../api/adminNetworkService';
import { ApiError } from '../../../api/client';
import type { CreateNetworkRequest } from '../../../types/admin';
import { aGenericConfig, anAdminNetwork } from '../../../test/builders';

const mocks = {
    create: vi.mocked(adminNetworkService.create),
    update: vi.mocked(adminNetworkService.update),
};

const replace = async (user: UserEvent, label: string, value: string) => {
    const field = screen.getByLabelText(label);
    await user.clear(field);
    if (value !== '') await user.type(field, value);
};

const fillRequired = async (user: UserEvent) => {
    await replace(user, 'Code', 'admitad');
    await replace(user, 'Name', 'Admitad');
    await replace(user, 'Secret reference', 'admitad');
    await replace(user, 'Max payout per conversion', '50');
    await replace(user, 'Click id param', 'subid');
    await replace(user, 'Transaction id param', 'order_id');
    await replace(user, 'Signature param', 'sig');
};

const submittedCreate = (): CreateNetworkRequest => mocks.create.mock.calls[0][0];

describe('NetworkFormModal', () => {
    beforeEach(() => {
        mocks.create.mockReset().mockResolvedValue(anAdminNetwork());
        mocks.update.mockReset().mockResolvedValue(anAdminNetwork());
    });

    it('sends a 14.1 % margin as 0.141 together with the GENERIC postback config', async () => {
        const onSaved = vi.fn();
        const user = userEvent.setup();
        render(<NetworkFormModal isOpen network={null} onClose={vi.fn()} onSaved={onSaved} />);

        await fillRequired(user);
        await replace(user, 'Platform margin (%)', '14.1');
        await replace(user, 'Approved values', 'approved, 1');
        await replace(user, 'Allowed IPs / CIDRs (one per line)', '20.76.54.40/29\n18.199.243.90');
        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
        const request = submittedCreate();
        expect(request.platformMargin).toBe(0.141);
        expect(request).toMatchObject({
            code: 'admitad', name: 'Admitad', adapterType: 'GENERIC', secretRef: 'admitad', payoutCurrency: 'USD',
            holdDays: 30, maxPayoutPerConversion: 50, postbackMode: 'ACTIVE', active: true,
            allowedIps: ['20.76.54.40/29', '18.199.243.90'],
        });
        expect(request.postbackConfig).toEqual({
            clickIdParam: 'subid', txnIdParam: 'order_id', payoutParam: null, currencyParam: null, statusParam: null,
            approvedValues: ['approved', '1'], pendingValues: [], reversedValues: [], signatureMode: 'HMAC_SHA256',
            signatureParam: 'sig', redactParams: [],
        });
    });

    it('shows the TOKEN hint while no allowed IP is entered', async () => {
        const user = userEvent.setup();
        render(<NetworkFormModal isOpen network={null} onClose={vi.fn()} onSaved={vi.fn()} />);

        expect(screen.queryByText('TOKEN mode requires at least one allowed IP')).not.toBeInTheDocument();
        await user.selectOptions(screen.getByLabelText('Signature mode'), 'TOKEN');
        expect(screen.getByText('TOKEN mode requires at least one allowed IP')).toBeInTheDocument();

        await user.type(screen.getByLabelText('Allowed IPs / CIDRs (one per line)'), '18.199.243.90');
        expect(screen.queryByText('TOKEN mode requires at least one allowed IP')).not.toBeInTheDocument();
    });

    it('rejects hostnames in the allowed IP list without calling the API', async () => {
        const user = userEvent.setup();
        render(<NetworkFormModal isOpen network={null} onClose={vi.fn()} onSaved={vi.fn()} />);

        await fillRequired(user);
        await replace(user, 'Allowed IPs / CIDRs (one per line)', 'postback.example.com');
        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(screen.getByText('Enter IP addresses or CIDR ranges only')).toBeInTheDocument();
        expect(mocks.create).not.toHaveBeenCalled();
    });

    it('edits without code and adapter, showing the stored margin as a percent', async () => {
        const network = anAdminNetwork({ id: 'net-1', platformMargin: 0.3, postbackConfig: aGenericConfig({ signatureMode: 'TOKEN' }), allowedIps: ['18.199.243.90'] });
        const onSaved = vi.fn();
        const user = userEvent.setup();
        render(<NetworkFormModal isOpen network={network} onClose={vi.fn()} onSaved={onSaved} />);

        expect(screen.getByLabelText('Code')).toBeDisabled();
        expect(screen.getByLabelText('Adapter')).toBeDisabled();
        expect(screen.getByLabelText('Platform margin (%)')).toHaveValue(30);
        expect(screen.getByLabelText('Platform margin (%)')).toHaveAccessibleDescription('The server enforces the configured range (default 20–50%).');
        expect(screen.getByLabelText('Hold (days)')).toHaveAccessibleDescription('The server enforces the configured range (default 7–180 days).');
        await user.selectOptions(screen.getByLabelText('Postback mode'), 'QUARANTINE');
        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
        const [id, request] = mocks.update.mock.calls[0];
        expect(id).toBe('net-1');
        expect(request).not.toHaveProperty('code');
        expect(request).not.toHaveProperty('adapterType');
        expect(request).toMatchObject({ platformMargin: 0.3, postbackMode: 'QUARANTINE', allowedIps: ['18.199.243.90'] });
        expect(request.postbackConfig?.signatureMode).toBe('TOKEN');
    });

    it('sends no postback config for a BITLABS network', async () => {
        const user = userEvent.setup();
        render(<NetworkFormModal isOpen network={null} onClose={vi.fn()} onSaved={vi.fn()} />);

        await user.selectOptions(screen.getByLabelText('Adapter'), 'BITLABS');
        expect(screen.queryByLabelText('Click id param')).not.toBeInTheDocument();
        await replace(user, 'Code', 'bitlabs');
        await replace(user, 'Name', 'BitLabs');
        await replace(user, 'Secret reference', 'bitlabs');
        await replace(user, 'Max payout per conversion', '20');
        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => expect(mocks.create).toHaveBeenCalledTimes(1));
        expect(submittedCreate()).toMatchObject({ adapterType: 'BITLABS', postbackConfig: null });
    });

    it('asks for an allowed IP before saving a CPX_RESEARCH network', async () => {
        const user = userEvent.setup();
        render(<NetworkFormModal isOpen network={null} onClose={vi.fn()} onSaved={vi.fn()} />);

        await user.selectOptions(screen.getByLabelText('Adapter'), 'CPX_RESEARCH');
        await replace(user, 'Code', 'cpxresearch');
        await replace(user, 'Name', 'CPX Research');
        await replace(user, 'Secret reference', 'cpxresearch');
        await replace(user, 'Max payout per conversion', '20');
        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(screen.getByText('CPX Research needs at least one allowed IP')).toBeInTheDocument();
        expect(mocks.create).not.toHaveBeenCalled();

        await replace(user, 'Allowed IPs / CIDRs (one per line)', '188.40.3.73');
        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => expect(mocks.create).toHaveBeenCalledTimes(1));
        expect(submittedCreate()).toMatchObject({ adapterType: 'CPX_RESEARCH', allowedIps: ['188.40.3.73'], postbackConfig: null });
    });

    it('shows the backend validation detail inline', async () => {
        mocks.create.mockRejectedValue(new ApiError(400, 'VALIDATION_FAILED', 'platformMargin must be within [0.1000, 0.6000]', null));
        const user = userEvent.setup();
        render(<NetworkFormModal isOpen network={null} onClose={vi.fn()} onSaved={vi.fn()} />);

        await fillRequired(user);
        await replace(user, 'Platform margin (%)', '5');
        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Please check the form fields: platformMargin must be within [0.1000, 0.6000]');
    });
});
