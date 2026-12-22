import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ConversionList } from '../ConversionList';
import { aConversion } from '../../../test/builders';

describe('ConversionList', () => {
    it('shows the bonus that is part of the reward', () => {
        render(<ConversionList conversions={[aConversion({ rewardPoints: 721, bonusPoints: 21 })]} />);
        expect(screen.getByText('+721 pts')).toBeInTheDocument();
        expect(screen.getByText('incl. 21 pts bonus')).toBeInTheDocument();
    });

    it('does not mention a bonus on rewards without one or on reversed rewards', () => {
        render(<ConversionList conversions={[aConversion(), aConversion({ status: 'REVERSED', rewardPoints: 721, bonusPoints: 21 })]} />);
        expect(screen.queryByText(/bonus/)).not.toBeInTheDocument();
    });
});
