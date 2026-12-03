import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import type { RedemptionEligibilityDto } from '../../types/redemption';
import { useFormatters } from '../../hooks/useFormatters';
import { ui } from '../../styles/classes';

interface RedemptionBlockedNoticeProps {
    eligibility: RedemptionEligibilityDto;
}

/** Lists every reason the user cannot redeem yet (spec 11.6). */
export function RedemptionBlockedNotice({ eligibility }: RedemptionBlockedNoticeProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const date = eligibility.eligibleFrom ? fmt.dateTime(eligibility.eligibleFrom) : '';

    return (
        <section role="status" className="mb-6 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-4 sm:p-5">
            <div className="mb-2 flex items-center gap-2">
                <ShieldAlert size={20} className="text-yellow-400" aria-hidden="true" />
                <h2 className="font-semibold text-yellow-200">{t('redemption.blockedTitle')}</h2>
            </div>
            <ul className="flex flex-col gap-2 pl-7 text-sm text-yellow-50/90">
                {eligibility.reasons.map(reason => (
                    <li key={reason} className="list-disc">
                        <span>{t(`redemption.reasons.${reason}`, { date })}</span>
                        {reason === 'PHONE_NOT_VERIFIED' && (
                            <>
                                {' '}
                                <Link to="/profile" className={ui.textLink}>{t('redemption.goToProfile')}</Link>
                            </>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}
