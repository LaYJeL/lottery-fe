import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NetworkTable } from '../NetworkTable';
import { anAdminNetwork } from '../../../test/builders';

describe('NetworkTable', () => {
    it('shows the postback URL template whenever the backend provides one', () => {
        const template = 'https://api.example.com/api/public/postback/cpxresearch?status={status}&hash={secure_hash}';
        render(<NetworkTable
            networks={[
                anAdminNetwork({ name: 'CPX Research', adapterType: 'CPX_RESEARCH', postbackConfig: null, postbackUrlExample: template }),
                anAdminNetwork({ name: 'BitLabs', adapterType: 'BITLABS', postbackConfig: null, postbackUrlExample: null }),
            ]}
            onEdit={vi.fn()}
            onCopyError={vi.fn()}
        />);

        expect(screen.getByText(template)).toBeInTheDocument();
        expect(screen.getAllByText('Postback URL template')).toHaveLength(1);
    });
});
