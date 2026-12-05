import type { OfferDto } from '../../types/offers';
import { OfferCard } from './OfferCard';

interface OfferListProps {
    offers: OfferDto[];
    pendingOfferId: string | null;
    onStart: (offerId: string) => void;
}

export function OfferList({ offers, pendingOfferId, onStart }: OfferListProps) {
    return (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer, index) => (
                <li key={offer.id} className={index < 9 ? 'motion-safe:animate-slide-up' : undefined}>
                    <OfferCard offer={offer} isPending={pendingOfferId === offer.id} onStart={onStart} />
                </li>
            ))}
        </ul>
    );
}
