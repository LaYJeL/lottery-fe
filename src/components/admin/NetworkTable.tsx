import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pencil } from 'lucide-react';
import { Badge, type BadgeVariant } from '../ui/Badge';
import { CopyButton } from '../common/CopyButton';
import { AdminTable } from './AdminTable';
import type { AdminNetworkDto, NetworkPostbackMode } from '../../types/admin';
import { useFormatters } from '../../hooks/useFormatters';
import { ui } from '../../styles/classes';

interface NetworkTableProps {
    networks: AdminNetworkDto[];
    onEdit: (network: AdminNetworkDto) => void;
    onCopyError: () => void;
}

const MODE_BADGE: Record<NetworkPostbackMode, BadgeVariant> = {
    ACTIVE: 'success',
    QUARANTINE: 'warning',
    DISABLED: 'error',
};

/** Networks with economics, postback mode, 90-day reversal rate, secret status and postback URLs (spec 11.6). */
export function NetworkTable({ networks, onEdit, onCopyError }: NetworkTableProps) {
    const { t } = useTranslation();
    const columns = [
        t('admin.networks.network'), t('admin.networks.economics'), t('admin.networks.postbackMode'), t('admin.networks.reversalRate'),
        t('admin.networks.postbackUrl'), t('admin.actions'),
    ];
    return (
        <AdminTable caption={t('admin.tabs.networks')} columns={columns}>
            {networks.map(network => <NetworkRow key={network.id} network={network} onEdit={onEdit} onCopyError={onCopyError} />)}
        </AdminTable>
    );
}

interface NetworkRowProps {
    network: AdminNetworkDto;
    onEdit: (network: AdminNetworkDto) => void;
    onCopyError: () => void;
}

const NetworkRow = memo(function NetworkRow({ network, onEdit, onCopyError }: NetworkRowProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    return (
        <tr data-testid={`network-${network.code}`}>
            <td className={ui.td}>
                <p className="font-medium text-white">{network.name}</p>
                <p className="font-mono text-xs text-slate-400">{network.code} · {network.adapterType}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                    <Badge size="sm" variant={network.active ? 'success' : 'default'}>{network.active ? t('admin.statusActive') : t('admin.statusInactive')}</Badge>
                    <Badge size="sm" variant={network.secretConfigured ? 'success' : 'error'}>
                        {network.secretConfigured ? t('admin.networks.secretOk') : t('admin.networks.secretMissing')}
                    </Badge>
                </div>
            </td>
            <td className={`${ui.td} whitespace-nowrap text-xs`}>
                <p>{t('admin.networks.marginValue', { value: fmt.percent(network.platformMargin) })}</p>
                <p>{t('admin.networks.holdValue', { days: network.holdDays })}</p>
                <p>{t('admin.networks.maxPayoutValue', { value: fmt.money(network.maxPayoutPerConversion, network.payoutCurrency) })}</p>
            </td>
            <td className={ui.td}>
                <Badge size="sm" variant={MODE_BADGE[network.postbackMode]}>{t(`admin.networks.modes.${network.postbackMode}`)}</Badge>
            </td>
            <td className={`${ui.td} whitespace-nowrap text-xs`}>
                <p className="text-sm text-white">{fmt.percent(network.stats.reversalRate90d)}</p>
                <p className="text-slate-400">{t('admin.networks.statsValue', { reversed: network.stats.reversed90d, total: network.stats.conversions90d })}</p>
            </td>
            <td className={`${ui.td} min-w-72`}>
                <div className="flex items-start gap-2">
                    <code className={`${ui.mono} flex-1`}>{network.postbackUrl}</code>
                    <CopyButton value={network.postbackUrl} label={t('admin.networks.copyPostbackUrl')} onError={onCopyError} />
                </div>
                {network.adapterType === 'GENERIC' && network.postbackUrlExample && (
                    <div className="mt-2">
                        <p className="text-xs text-slate-400">{t('admin.networks.postbackUrlExample')}</p>
                        <div className="flex items-start gap-2">
                            <code className={`${ui.mono} flex-1`}>{network.postbackUrlExample}</code>
                            <CopyButton value={network.postbackUrlExample} label={t('admin.networks.copyPostbackUrlExample')} onError={onCopyError} />
                        </div>
                    </div>
                )}
            </td>
            <td className={ui.td}>
                <button type="button" className={ui.smallButton} onClick={() => onEdit(network)} aria-label={t('admin.editItem', { name: network.name })}>
                    <Pencil size={14} aria-hidden="true" />
                    {t('admin.edit')}
                </button>
            </td>
        </tr>
    );
});
