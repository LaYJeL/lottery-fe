import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PointsBalanceCard } from '../PointsBalanceCard';
import { aBalance } from '../../../test/builders';

describe('PointsBalanceCard', () => {
    it('shows pending, available and reserved balances formatted', () => {
        render(<PointsBalanceCard balance={aBalance({ pending: 2100, available: 15600, reserved: 13000 })} />);

        expect(screen.getByText('Available')).toBeInTheDocument();
        expect(screen.getByText('15,600')).toBeInTheDocument();
        expect(screen.getByText('Pending')).toBeInTheDocument();
        expect(screen.getByText('2,100')).toBeInTheDocument();
        expect(screen.getByText('Reserved')).toBeInTheDocument();
        expect(screen.getByText('13,000')).toBeInTheDocument();
        expect(screen.getByText('Available after the hold period')).toBeInTheDocument();
        expect(screen.getByText(/Points have no cash value/)).toBeInTheDocument();
    });

    it('shows the debt notice only when debt > 0', () => {
        const { rerender } = render(<PointsBalanceCard balance={aBalance({ debt: 0 })} />);
        expect(screen.queryByText('Points owed')).not.toBeInTheDocument();

        rerender(<PointsBalanceCard balance={aBalance({ debt: 1200 })} />);
        expect(screen.getByText('Points owed')).toBeInTheDocument();
        expect(screen.getByText(/1,200 pts will be deducted from future rewards/)).toBeInTheDocument();
    });
});
