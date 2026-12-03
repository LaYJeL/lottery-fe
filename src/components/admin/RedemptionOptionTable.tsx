import { useTranslation } from 'react-i18next';
import { Pencil } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { AdminTable } from './AdminTable';
import type { AdminRedemptionOptionDto } from '../../types/admin';
import { useFormatters } from '../../hooks/useFormatters';
import { ui } from '../../styles/classes';

interface RedemptionOptionTableProps {
    options: AdminRedemptionOptionDto[];
    onEdit: (option: AdminRedemptionOptionDto) => void;
}

/** All reward options incl. inactive ones, with the implied points-per-unit rate (spec 11.6). */
export function RedemptionOptionTable({ options, onEdit }: RedemptionOptionTableProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const columns = [
        t('admin.options.code'), t('admin.options.titleField'), t('admin.options.pointsCost'), t('admin.options.faceValue'),
        t('admin.options.impliedRateColumn'), t('admin.options.active'), t('admin.options.sortOrder'), t('admin.actions'),
    ];
    return (
        <AdminTable caption={t('admin.tabs.options')} columns={columns}>
            {options.map(option => (
                <tr key={option.id} data-testid={`option-row-${option.code}`}>
                    <td className={`${ui.td} font-mono text-xs`}>{option.code}</td>
                    <td className={ui.td}>{option.title}</td>
                    <td className={`${ui.td} whitespace-nowrap tabular-nums`}>
                        {t('redemption.cost', { points: fmt.points(option.pointsCost) })}
                        <p className="text-xs text-slate-400">{t('admin.options.minPointsCost', { points: fmt.points(option.minPointsCost) })}</p>
                    </td>
                    <td className={`${ui.td} whitespace-nowrap tabular-nums`}>{fmt.money(option.faceValue, option.faceCurrency)}</td>
                    <td className={`${ui.td} tabular-nums`}>{fmt.decimal(option.impliedPointsPerUnit)}</td>
                    <td className={ui.td}>
                        <Badge size="sm" variant={option.active ? 'success' : 'default'}>{option.active ? t('admin.statusActive') : t('admin.statusInactive')}</Badge>
                    </td>
                    <td className={`${ui.td} tabular-nums`}>{option.sortOrder}</td>
                    <td className={ui.td}>
                        <button type="button" className={ui.smallButton} onClick={() => onEdit(option)} aria-label={t('admin.editItem', { name: option.title })}>
                            <Pencil size={14} aria-hidden="true" />
                            {t('admin.edit')}
                        </button>
                    </td>
                </tr>
            ))}
        </AdminTable>
    );
}
