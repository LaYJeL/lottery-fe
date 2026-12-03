import { memo, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Gift } from 'lucide-react';
import { Button } from '../ui/Button';
import { ProgressBar } from '../common/ProgressBar';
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
        <article className={`${ui.card} ${ui.cardInteractive} flex h-full flex-col gap-3`} data-testid={`option-${option.code}`}>
            <div className="flex items-start gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-linear-to-br from-indigo-600 to-purple-600">
                    {imageUrl ? <img src={imageUrl} alt="" className="h-full w-full object-cover" /> : <Gift size={26} aria-hidden="true" />}
                </div>
                <div className="min-w-0">
                    <h3 className="font-semibold leading-snug text-white">{option.title}</h3>
                    <p className="text-sm text-slate-400">{t('redemption.faceValue', { value: fmt.money(option.faceValue, option.faceCurrency) })}</p>
                </div>
            </div>
            {option.description && <p className="line-clamp-3 text-sm text-slate-400">{option.description}</p>}
            <p className="text-xl font-bold tabular-nums text-indigo-200">{t('redemption.cost', { points: fmt.points(option.pointsCost) })}</p>
            {blockReason === 'insufficient' && (
                <div>
                    <ProgressBar value={available} max={option.pointsCost} label={t('points.progressLabel')} />
                    <p className="mt-1 text-xs text-slate-400">{t('points.toGo', { points: fmt.points(option.pointsCost - available) })}</p>
                </div>
            )}
            <div className="mt-auto flex flex-col gap-2 pt-1">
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
