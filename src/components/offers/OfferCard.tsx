import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Gift } from 'lucide-react';
import { Button } from '../ui/Button';
import { HexTile } from '../brand/HexTile';
import { HoneycombField } from '../brand/HoneycombField';
import type { OfferDto } from '../../types/offers';
import { useFormatters } from '../../hooks/useFormatters';
import { isHttpsUrl } from '../../utils/safeUrl';
import { ui } from '../../styles/classes';

interface OfferCardProps {
    offer: OfferDto;
    isPending: boolean;
    onStart: (offerId: string) => void;
}

export const OfferCard = memo(function OfferCard({ offer, isPending, onStart }: OfferCardProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const imageUrl = offer.imageUrl && isHttpsUrl(offer.imageUrl) ? offer.imageUrl : null;

    return (
        <article className={`${ui.surface} ${ui.cardInteractive} flex h-full flex-col overflow-hidden`}>
            <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#241a52]">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={offer.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out-expo motion-safe:group-hover:scale-105"
                    />
                ) : (
                    <>
                        <HoneycombField className="h-full w-full" />
                        <span className="absolute inset-0 flex items-center justify-center">
                            <HexTile className="h-14 w-14"><Gift size={26} /></HexTile>
                        </span>
                    </>
                )}
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5">
                <h2 className="text-lg font-semibold leading-snug text-white">{offer.title}</h2>
                {offer.description && <p className="line-clamp-3 text-sm text-slate-400">{offer.description}</p>}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                    <p className="text-xl font-semibold tabular-nums text-green-300">{t('offers.reward', { points: fmt.points(offer.rewardPoints) })}</p>
                    <Button
                        isLoading={isPending}
                        disabled={isPending}
                        onClick={() => onStart(offer.id)}
                        rightIcon={<ArrowUpRight size={18} className="transition-transform duration-300 ease-out-expo motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />}
                    >
                        {isPending ? t('offers.opening') : t('offers.start')}
                    </Button>
                </div>
            </div>
        </article>
    );
});
