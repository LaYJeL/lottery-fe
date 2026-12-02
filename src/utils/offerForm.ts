import type { AdminOfferDto, CreateOfferRequest, UpdateOfferRequest } from '../types/admin';
import {
    blankToNull, compactErrors, countryCodes, httpsUrl, integer, integerInRange, parseDecimal, parseInteger, positiveDecimal,
    requiredText, splitList, type FieldErrors,
} from './formValidation';

export interface OfferFormValues {
    networkId: string;
    externalId: string;
    title: string;
    description: string;
    imageUrl: string;
    trackingUrlTemplate: string;
    payout: string;
    rewardPoints: string;
    maxConversionsPerClick: string;
    /** Empty = unlimited (null). */
    maxConversionsPerUser: string;
    /** Comma-separated ISO alpha-2 codes; empty = all countries. */
    countryCodes: string;
    active: boolean;
    sortOrder: string;
}

// offers constraints (spec 5.4, 9.2).
export const MAX_EXTERNAL_ID = 128;
export const MAX_OFFER_TITLE = 255;
export const MAX_OFFER_IMAGE_URL = 500;
export const MAX_TRACKING_URL = 2048;
const MAX_CONVERSIONS_PER_CLICK = 100;
const CLICK_ID_PLACEHOLDER = '{click_id}';

export const emptyOfferForm = (networkId: string): OfferFormValues => ({
    networkId, externalId: '', title: '', description: '', imageUrl: '', trackingUrlTemplate: '', payout: '', rewardPoints: '',
    maxConversionsPerClick: '1', maxConversionsPerUser: '', countryCodes: '', active: true, sortOrder: '0',
});

export const offerToForm = (offer: AdminOfferDto): OfferFormValues => ({
    networkId: offer.networkId,
    externalId: offer.externalId,
    title: offer.title,
    description: offer.description ?? '',
    imageUrl: offer.imageUrl ?? '',
    trackingUrlTemplate: offer.trackingUrlTemplate,
    payout: String(offer.payout),
    rewardPoints: String(offer.rewardPoints),
    maxConversionsPerClick: String(offer.maxConversionsPerClick),
    maxConversionsPerUser: offer.maxConversionsPerUser === null ? '' : String(offer.maxConversionsPerUser),
    countryCodes: offer.countryCodes.join(', '),
    active: offer.active,
    sortOrder: String(offer.sortOrder),
});

/** `https://` and must contain `{click_id}` (spec 9.2 offer validation). */
function trackingUrlError(value: string) {
    const urlError = httpsUrl(value, MAX_TRACKING_URL, true);
    if (urlError) return urlError;
    return value.includes(CLICK_ID_PLACEHOLDER) ? undefined : { key: 'admin.validation.clickIdPlaceholder' };
}

export function validateOfferForm(values: OfferFormValues): FieldErrors<OfferFormValues> {
    return compactErrors<OfferFormValues>({
        networkId: values.networkId === '' ? { key: 'admin.validation.required' } : undefined,
        externalId: requiredText(values.externalId, MAX_EXTERNAL_ID),
        title: requiredText(values.title, MAX_OFFER_TITLE),
        imageUrl: httpsUrl(values.imageUrl, MAX_OFFER_IMAGE_URL, false),
        trackingUrlTemplate: trackingUrlError(values.trackingUrlTemplate),
        payout: positiveDecimal(values.payout),
        rewardPoints: integerInRange(values.rewardPoints, 1),
        maxConversionsPerClick: integerInRange(values.maxConversionsPerClick, 1, MAX_CONVERSIONS_PER_CLICK),
        maxConversionsPerUser: values.maxConversionsPerUser.trim() === '' ? undefined : integerInRange(values.maxConversionsPerUser, 1),
        countryCodes: countryCodes(values.countryCodes),
        sortOrder: integer(values.sortOrder),
    });
}

/** Update body; the payout is sent as typed (the backend normalizes its scale, spec 11.1). */
export const toUpdateOfferRequest = (values: OfferFormValues): UpdateOfferRequest => ({
    title: values.title.trim(),
    description: blankToNull(values.description),
    imageUrl: blankToNull(values.imageUrl),
    trackingUrlTemplate: values.trackingUrlTemplate.trim(),
    payout: parseDecimal(values.payout) ?? 0,
    rewardPoints: parseInteger(values.rewardPoints) ?? 0,
    maxConversionsPerClick: parseInteger(values.maxConversionsPerClick) ?? 1,
    maxConversionsPerUser: parseInteger(values.maxConversionsPerUser),
    countryCodes: splitList(values.countryCodes),
    active: values.active,
    sortOrder: parseInteger(values.sortOrder) ?? 0,
});

export const toCreateOfferRequest = (values: OfferFormValues): CreateOfferRequest => ({
    networkId: values.networkId,
    externalId: values.externalId.trim(),
    ...toUpdateOfferRequest(values),
});
