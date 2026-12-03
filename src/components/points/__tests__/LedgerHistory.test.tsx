import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { LedgerHistory } from '../LedgerHistory';
import { aLedgerEntry } from '../../../test/builders';

describe('LedgerHistory', () => {
    it('renders a DEBT increase in red and an AVAILABLE credit in green', () => {
        render(
            <LedgerHistory
                entries={[
                    aLedgerEntry({ id: 'debt', transactionType: 'CONVERSION_REVERSAL_CLAWBACK', accountType: 'DEBT', amount: 700, balanceAfter: 700 }),
                    aLedgerEntry({ id: 'available', transactionType: 'CONVERSION_RELEASE', accountType: 'AVAILABLE', amount: 700, balanceAfter: 5600 }),
                ]}
            />,
        );

        const [debtRow, availableRow] = screen.getAllByRole('listitem');

        const debtAmount = within(debtRow).getByText('+700');
        expect(debtAmount).toHaveClass('text-red-400');
        expect(debtAmount).toHaveAttribute('data-tone', 'negative');
        expect(within(debtRow).getByText('Owed: 700 pts')).toBeInTheDocument();
        expect(within(debtRow).getByText('Reward reversed')).toBeInTheDocument();
        expect(within(debtRow).getByText('Owed')).toBeInTheDocument();

        const availableAmount = within(availableRow).getByText('+700');
        expect(availableAmount).toHaveClass('text-green-400');
        expect(availableAmount).toHaveAttribute('data-tone', 'positive');
        expect(within(availableRow).getByText('Balance: 5,600 pts')).toBeInTheDocument();
        expect(within(availableRow).getByText('Reward available')).toBeInTheDocument();
    });

    it('renders a debt settlement (negative DEBT amount) in green and a redemption reserve in red', () => {
        render(
            <LedgerHistory
                entries={[
                    aLedgerEntry({ id: 'settle', accountType: 'DEBT', amount: -300, balanceAfter: 400 }),
                    aLedgerEntry({ id: 'reserve', transactionType: 'REDEMPTION_RESERVE', accountType: 'AVAILABLE', amount: -13000, balanceAfter: 2600 }),
                ]}
            />,
        );
        expect(screen.getByText('-300')).toHaveAttribute('data-tone', 'positive');
        expect(screen.getByText('-13,000')).toHaveAttribute('data-tone', 'negative');
        expect(screen.getByText('Redemption requested')).toBeInTheDocument();
    });
});
