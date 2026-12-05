import type { RedemptionEligibilityDto, RedemptionOptionDto } from '../../types/redemption';
import { optionBlockReason } from '../../utils/redemption';
import { RedemptionOptionCard } from './RedemptionOptionCard';

interface RedemptionOptionsGridProps {
    options: RedemptionOptionDto[];
    available: number;
    eligibility: RedemptionEligibilityDto | null;
    onRedeem: (option: RedemptionOptionDto) => void;
}

export function RedemptionOptionsGrid({ options, available, eligibility, onRedeem }: RedemptionOptionsGridProps) {
    return (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {options.map(option => (
                <li key={option.id} className="motion-safe:animate-slide-up">
                    <RedemptionOptionCard
                        option={option}
                        available={available}
                        blockReason={optionBlockReason(option, available, eligibility)}
                        onRedeem={onRedeem}
                    />
                </li>
            ))}
        </ul>
    );
}
