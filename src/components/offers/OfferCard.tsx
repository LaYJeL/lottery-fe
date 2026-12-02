import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Gift, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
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
        <article className={`${ui.card} ${ui.cardInteractive} flex flex-col overflow-hidden p-0 sm:p-0`}>
            <div className="relative aspect-video w-full overflow-hidden bg-linear-to-br from-indigo-600/40 to-purple-600/40">
                {imageUrl ? (
                    <img src={imageUrl} alt={offer.title} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                    <div className="flex h-full items-center justify-center text-indigo-200" aria-hidden="true">
                        <Gift size={40} />
                    </div>
                )}
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-3 py-1 text-sm font-semibold text-green-300 backdrop-blur">
                    <Sparkles size={14} aria-hidden="true" />
                    {t('offers.reward', { points: fmt.points(offer.rewardPoints) })}
                </span>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
                <h2 className="text-lg font-semibold leading-snug text-white">{offer.title}</h2>
                {offer.description && <p className="line-clamp-3 text-sm text-slate-400">{offer.description}</p>}
                <div className="mt-auto pt-2">
                    <Button fullWidth isLoading={isPending} disabled={isPending} onClick={() => onStart(offer.id)}>
                        {isPending ? t('offers.opening') : t('offers.start')}
                    </Button>
                </div>
            </div>
        </article>
    );
});
