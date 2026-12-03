import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pencil } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { AdminTable } from './AdminTable';
import type { AdminOfferDto } from '../../types/admin';
import { useFormatters } from '../../hooks/useFormatters';
import { ui } from '../../styles/classes';

interface OfferTableProps {
    offers: AdminOfferDto[];
    onEdit: (offer: AdminOfferDto) => void;
}

export function OfferTable({ offers, onEdit }: OfferTableProps) {
    const { t } = useTranslation();
    const columns = [
        t('admin.offers.titleField'), t('admin.offers.network'), t('admin.offers.payout'), t('admin.offers.rewardPoints'),
        t('admin.offers.limits'), t('admin.offers.countries'), t('admin.offers.active'), t('admin.actions'),
    ];
    return (
        <AdminTable caption={t('admin.tabs.offers')} columns={columns}>
            {offers.map(offer => <OfferRow key={offer.id} offer={offer} onEdit={onEdit} />)}
        </AdminTable>
    );
}

const OfferRow = memo(function OfferRow({ offer, onEdit }: { offer: AdminOfferDto; onEdit: (offer: AdminOfferDto) => void }) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    return (
        <tr data-testid={`offer-${offer.externalId}`}>
            <td className={`${ui.td} min-w-48`}>
                <p className="font-medium text-white">{offer.title}</p>
                <p className={`${ui.mono} text-slate-400`}>{offer.externalId}</p>
            </td>
            <td className={`${ui.td} font-mono text-xs`}>{offer.networkCode}</td>
            <td className={`${ui.td} whitespace-nowrap tabular-nums`}>{fmt.money(offer.payout, offer.payoutCurrency)}</td>
            <td className={`${ui.td} whitespace-nowrap tabular-nums`}>
                {t('redemption.cost', { points: fmt.points(offer.rewardPoints) })}
                <p className="text-xs text-slate-400">{t('admin.offers.maxRewardPoints', { points: fmt.points(offer.maxRewardPoints) })}</p>
            </td>
            <td className={`${ui.td} whitespace-nowrap text-xs`}>
                <p>{t('admin.offers.perClickValue', { value: offer.maxConversionsPerClick })}</p>
                <p>
                    {offer.maxConversionsPerUser === null
                        ? t('admin.offers.perUserUnlimited')
                        : t('admin.offers.perUserValue', { value: offer.maxConversionsPerUser })}
                </p>
            </td>
            <td className={`${ui.td} text-xs`}>{offer.countryCodes.length > 0 ? offer.countryCodes.join(', ') : t('admin.offers.allCountries')}</td>
            <td className={ui.td}>
                <Badge size="sm" variant={offer.active ? 'success' : 'default'}>{offer.active ? t('admin.statusActive') : t('admin.statusInactive')}</Badge>
            </td>
            <td className={ui.td}>
                <button type="button" className={ui.smallButton} onClick={() => onEdit(offer)} aria-label={t('admin.editItem', { name: offer.title })}>
                    <Pencil size={14} aria-hidden="true" />
                    {t('admin.edit')}
                </button>
            </td>
        </tr>
    );
});
