import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckboxField, SelectField, TextAreaField, TextField } from './form/FormFields';
import type { UseAdminFormReturn } from '../../hooks/useAdminForm';
import type { AdminNetworkDto, AdminOfferDto } from '../../types/admin';
import { useFormatters } from '../../hooks/useFormatters';
import {
    MAX_EXTERNAL_ID, MAX_OFFER_IMAGE_URL, MAX_OFFER_TITLE, MAX_TRACKING_URL, type OfferFormValues,
} from '../../utils/offerForm';

type Form = UseAdminFormReturn<OfferFormValues>;

interface OfferFormFieldsProps {
    form: Pick<Form, 'values' | 'errorText' | 'setText' | 'setFlag'>;
    /** GENERIC networks offers can be added to (spec 9.2). */
    networks: AdminNetworkDto[];
    /** The saved offer when editing (network and external id are then immutable). */
    offer: AdminOfferDto | null;
}

export function OfferFormFields({ form, networks, offer }: OfferFormFieldsProps) {
    const { t } = useTranslation();
    const fmt = useFormatters();
    const { values, errorText, setText, setFlag } = form;
    const isEdit = offer !== null;
    const setCountries = useCallback((name: 'countryCodes', value: string) => setText(name, value.toUpperCase()), [setText]);

    const networkOptions = useMemo(() => {
        const options = networks.map(network => ({ value: network.id, label: `${network.name} (${network.code})` }));
        if (offer && !options.some(option => option.value === offer.networkId)) {
            options.push({ value: offer.networkId, label: offer.networkCode });
        }
        return isEdit ? options : [{ value: '', label: t('admin.offers.selectNetwork') }, ...options];
    }, [networks, offer, isEdit, t]);

    const currency = offer?.payoutCurrency ?? networks.find(network => network.id === values.networkId)?.payoutCurrency;

    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SelectField
                    name="networkId" label={t('admin.offers.network')} value={values.networkId} options={networkOptions}
                    onValueChange={setText} error={errorText('networkId')} disabled={isEdit}
                />
                <TextField
                    name="externalId" label={t('admin.offers.externalId')} value={values.externalId} onValueChange={setText}
                    error={errorText('externalId')} disabled={isEdit} maxLength={MAX_EXTERNAL_ID} autoComplete="off" className="font-mono"
                />
            </div>
            <TextField name="title" label={t('admin.offers.titleField')} value={values.title} onValueChange={setText} error={errorText('title')} maxLength={MAX_OFFER_TITLE} />
            <TextAreaField name="description" label={t('admin.offers.description')} value={values.description} onValueChange={setText} error={errorText('description')} />
            <TextField
                name="trackingUrlTemplate" label={t('admin.offers.trackingUrl')} value={values.trackingUrlTemplate} onValueChange={setText}
                error={errorText('trackingUrlTemplate')} type="url" inputMode="url" maxLength={MAX_TRACKING_URL} placeholder={t('admin.urlPlaceholder')} spellCheck={false}
                className="font-mono text-sm"
            />
            <TextField
                name="imageUrl" label={t('admin.offers.imageUrl')} value={values.imageUrl} onValueChange={setText} error={errorText('imageUrl')}
                type="url" inputMode="url" maxLength={MAX_OFFER_IMAGE_URL} placeholder={t('admin.urlPlaceholder')}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField
                    name="payout" label={t('admin.offers.payout')} value={values.payout} onValueChange={setText} error={errorText('payout')}
                    type="number" inputMode="decimal" min={0} step="0.0001" hint={currency ? t('admin.offers.payoutCurrency', { currency }) : null}
                />
                <TextField
                    name="rewardPoints" label={t('admin.offers.rewardPoints')} value={values.rewardPoints} onValueChange={setText}
                    error={errorText('rewardPoints')} type="number" inputMode="numeric" min={1} step={1}
                    hint={offer ? t('admin.offers.maxRewardPoints', { points: fmt.points(offer.maxRewardPoints) }) : t('admin.offers.maxRewardPointsAfterSave')}
                />
                <TextField
                    name="maxConversionsPerClick" label={t('admin.offers.maxConversionsPerClick')} value={values.maxConversionsPerClick}
                    onValueChange={setText} error={errorText('maxConversionsPerClick')} type="number" inputMode="numeric" min={1} max={100} step={1}
                />
                <TextField
                    name="maxConversionsPerUser" label={t('admin.offers.maxConversionsPerUser')} value={values.maxConversionsPerUser}
                    onValueChange={setText} error={errorText('maxConversionsPerUser')} type="number" inputMode="numeric" min={1} step={1}
                />
            </div>
            <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                    <TextField
                        name="countryCodes" label={t('admin.offers.countryCodes')} value={values.countryCodes} onValueChange={setCountries}
                        error={errorText('countryCodes')} placeholder={t('admin.offers.countriesPlaceholder')} autoComplete="off" spellCheck={false}
                    />
                </div>
                <TextField
                    name="sortOrder" label={t('admin.offers.sortOrder')} value={values.sortOrder} onValueChange={setText}
                    error={errorText('sortOrder')} type="number" inputMode="numeric" step={1}
                />
            </div>
            <CheckboxField name="active" label={t('admin.offers.active')} checked={values.active} onCheckedChange={setFlag} />
        </>
    );
}
