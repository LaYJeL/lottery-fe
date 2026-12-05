import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';
import { SelectField, TextField } from './form/FormFields';
import type { UseAdminFormReturn } from '../../hooks/useAdminForm';
import { SIGNATURE_MODES, type NetworkFormValues } from '../../utils/networkForm';

type Form = UseAdminFormReturn<NetworkFormValues>;

interface GenericConfigFieldsProps {
    values: NetworkFormValues;
    errorText: Form['errorText'];
    setText: Form['setText'];
    /** TOKEN without allowed IPs: shown as a hint only, the backend rejects it (spec 9.2). */
    showTokenHint: boolean;
}

type ParamField = 'clickIdParam' | 'txnIdParam' | 'payoutParam' | 'currencyParam' | 'statusParam' | 'signatureParam';
type ListField = 'approvedValues' | 'pendingValues' | 'reversedValues' | 'redactParams';

// Example values are technical parameter names from the spec (5.4), not translatable copy.
const PARAM_FIELDS: { name: ParamField; placeholder: string }[] = [
    { name: 'clickIdParam', placeholder: 'click_id' },
    { name: 'txnIdParam', placeholder: 'txn_id' },
    { name: 'payoutParam', placeholder: 'payout' },
    { name: 'currencyParam', placeholder: 'currency' },
    { name: 'statusParam', placeholder: 'status' },
];

const LIST_FIELDS: { name: ListField; placeholder: string }[] = [
    { name: 'approvedValues', placeholder: 'approved, 1' },
    { name: 'pendingValues', placeholder: 'pending, 0' },
    { name: 'reversedValues', placeholder: 'rejected, reversed, -1' },
];

/** GENERIC postback parameter mapping (spec 5.4); value lists are comma-separated. */
export function GenericConfigFields({ values, errorText, setText, showTokenHint }: GenericConfigFieldsProps) {
    const { t } = useTranslation();
    const signatureOptions = useMemo(() => SIGNATURE_MODES.map(value => ({ value, label: value })), []);
    const tokenHint = showTokenHint ? (
        <span className="flex items-center gap-1.5 text-yellow-300" role="status">
            <AlertTriangle size={14} aria-hidden="true" />
            {t('admin.networks.tokenNeedsIps')}
        </span>
    ) : null;

    return (
        <fieldset className="flex flex-col gap-4 rounded-xl border border-white/10 p-4">
            <legend className="px-1 text-sm font-semibold text-white">{t('admin.networks.genericConfig')}</legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {PARAM_FIELDS.map(field => (
                    <TextField
                        key={field.name} name={field.name} label={t(`admin.networks.${field.name}`)} value={values[field.name]}
                        onValueChange={setText} error={errorText(field.name)} placeholder={field.placeholder} maxLength={64}
                        autoComplete="off" spellCheck={false} className="font-mono"
                    />
                ))}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {LIST_FIELDS.map(field => (
                    <TextField
                        key={field.name} name={field.name} label={t(`admin.networks.${field.name}`)} value={values[field.name]}
                        onValueChange={setText} placeholder={field.placeholder} hint={t('admin.networks.commaSeparated')} autoComplete="off" spellCheck={false}
                    />
                ))}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SelectField
                    name="signatureMode" label={t('admin.networks.signatureMode')} value={values.signatureMode} options={signatureOptions}
                    onValueChange={setText} hint={tokenHint}
                />
                <TextField
                    name="signatureParam" label={t('admin.networks.signatureParam')} value={values.signatureParam} onValueChange={setText}
                    error={errorText('signatureParam')} placeholder={t('admin.networks.signatureParamPlaceholder')} maxLength={64} autoComplete="off" spellCheck={false} className="font-mono"
                />
            </div>
            <TextField
                name="redactParams" label={t('admin.networks.redactParams')} value={values.redactParams} onValueChange={setText}
                autoComplete="off" spellCheck={false}
            />
        </fieldset>
    );
}
