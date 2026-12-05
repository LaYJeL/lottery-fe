import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckboxField, SelectField, TextAreaField, TextField } from './form/FormFields';
import type { UseAdminFormReturn } from '../../hooks/useAdminForm';
import {
    ADAPTER_TYPES, POSTBACK_MODES, SERVER_DEFAULT_HOLD_DAYS, SERVER_DEFAULT_MARGIN_PERCENT, type NetworkFormValues,
} from '../../utils/networkForm';

type Form = UseAdminFormReturn<NetworkFormValues>;

interface NetworkBaseFieldsProps {
    values: NetworkFormValues;
    errorText: Form['errorText'];
    setText: Form['setText'];
    setFlag: Form['setFlag'];
    /** Code and adapter type are immutable after creation (spec 9.2). */
    isEdit: boolean;
}

export function NetworkBaseFields({ values, errorText, setText, setFlag, isEdit }: NetworkBaseFieldsProps) {
    const { t } = useTranslation();
    const adapterOptions = useMemo(() => ADAPTER_TYPES.map(value => ({ value, label: value })), []);
    const modeOptions = useMemo(() => POSTBACK_MODES.map(value => ({ value, label: t(`admin.networks.modes.${value}`) })), [t]);

    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField
                    name="code" label={t('admin.networks.code')} value={values.code} onValueChange={setText} error={errorText('code')}
                    disabled={isEdit} maxLength={32} autoComplete="off" className="font-mono"
                />
                <TextField name="name" label={t('admin.networks.name')} value={values.name} onValueChange={setText} error={errorText('name')} maxLength={120} />
                <SelectField
                    name="adapterType" label={t('admin.networks.adapterType')} value={values.adapterType} options={adapterOptions}
                    onValueChange={setText} disabled={isEdit}
                />
                <TextField
                    name="secretRef" label={t('admin.networks.secretRef')} value={values.secretRef} onValueChange={setText} error={errorText('secretRef')}
                    hint={t('admin.networks.secretRefHint')} maxLength={32} autoComplete="off" className="font-mono"
                />
            </div>
            <TextAreaField
                name="allowedIps" label={t('admin.networks.allowedIps')} value={values.allowedIps} onValueChange={setText}
                error={errorText('allowedIps')} rows={3} spellCheck={false} className="font-mono"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField
                    name="payoutCurrency" label={t('admin.networks.payoutCurrency')} value={values.payoutCurrency} onValueChange={setText}
                    error={errorText('payoutCurrency')} maxLength={3} autoComplete="off"
                />
                <TextField
                    name="marginPercent" label={t('admin.networks.margin')} value={values.marginPercent} onValueChange={setText}
                    error={errorText('marginPercent')} type="number" inputMode="decimal" min={0} max={99.99} step="0.01"
                    hint={t('admin.networks.marginHint', SERVER_DEFAULT_MARGIN_PERCENT)}
                />
                <TextField
                    name="holdDays" label={t('admin.networks.holdDays')} value={values.holdDays} onValueChange={setText}
                    error={errorText('holdDays')} type="number" inputMode="numeric" min={1} max={180} step={1}
                    hint={t('admin.networks.holdDaysHint', SERVER_DEFAULT_HOLD_DAYS)}
                />
                <TextField
                    name="maxPayoutPerConversion" label={t('admin.networks.maxPayout')} value={values.maxPayoutPerConversion} onValueChange={setText}
                    error={errorText('maxPayoutPerConversion')} type="number" inputMode="decimal" min={0} step="0.01"
                />
            </div>
            <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
                <SelectField name="postbackMode" label={t('admin.networks.postbackMode')} value={values.postbackMode} options={modeOptions} onValueChange={setText} />
                <div className="pb-3"><CheckboxField name="active" label={t('admin.networks.active')} checked={values.active} onCheckedChange={setFlag} /></div>
            </div>
        </>
    );
}
