import { memo, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/Button';
import { HoneycombCard } from '../brand/HoneycombCard';
import type { RedemptionOptionDto } from '../../types/redemption';
import type { OptionBlockReason } from '../../utils/redemption';
import { useFormatters } from '../../hooks/useFormatters';
import { isHttpsUrl } from '../../utils/safeUrl';
import { ui } from '../../styles/classes';

interface RedemptionOptionCardProps {
    option: RedemptionOptionDto;
    available: number;
    blockReason: OptionBlockReason | null;
    onRedeem: (option: RedemptionOptionDto) => void;
}

const REASON_KEYS: Record<OptionBlockReason, string> = {
    insufficient: 'redemption.reasons.insufficient',
    capRemaining: 'redemption.reasons.capRemaining',
    notEligible: 'redemption.blockedTitle',
};

export const RedemptionOptionCard = memo(function RedemptionOptionCard({ option, available, blockReason, onRedeem }: RedemptionOptionCardProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const reasonId = useId();
    const imageUrl = option.imageUrl && isHttpsUrl(option.imageUrl) ? option.imageUrl : null;

    return (
        <article className={`${ui.card} flex h-full flex-col gap-4`} data-testid={`option-${option.code}`}>
            {imageUrl
                ? <img src={imageUrl} alt="" className="aspect-[320/196] w-full rounded-2xl object-cover" />
                : <HoneycombCard progress={available / option.pointsCost} />}
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <h3 className="font-semibold leading-snug text-white">{option.title}</h3>
                    <p className="mt-0.5 text-sm text-slate-400">{t('redemption.faceValue', { value: fmt.money(option.faceValue, option.faceCurrency) })}</p>
                </div>
                <p className="shrink-0 font-semibold tabular-nums text-white">{t('redemption.cost', { points: fmt.points(option.pointsCost) })}</p>
            </div>
            {option.description && <p className="line-clamp-3 text-sm text-slate-400">{option.description}</p>}
            {blockReason === 'insufficient' && (
                <div>
                    <progress className="sr-only" value={Math.max(available, 0)} max={option.pointsCost} aria-label={t('points.progressLabel')} />
                    <p className="text-sm tabular-nums text-slate-300">{t('points.toGo', { points: fmt.points(option.pointsCost - available) })}</p>
                </div>
            )}
            <div className="mt-auto flex flex-col gap-2">
                <Button
                    fullWidth
                    disabled={blockReason !== null}
                    aria-describedby={blockReason ? reasonId : undefined}
                    onClick={() => onRedeem(option)}
                >
                    {t('redemption.redeem')}
                </Button>
                {blockReason && <p id={reasonId} className="text-center text-xs text-slate-400">{t(REASON_KEYS[blockReason])}</p>}
            </div>
        </article>
    );
});
