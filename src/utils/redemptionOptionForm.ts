import type { AdminRedemptionOptionDto, UpsertRedemptionOptionRequest } from '../types/admin';
import {
    blankToNull, compactErrors, CURRENCY_CODE, httpsUrl, integer, integerInRange, matches, parseDecimal, parseInteger,
    positiveDecimal, requiredText, type FieldErrors,
} from './formValidation';

export interface RedemptionOptionFormValues {
    code: string;
    title: string;
    description: string;
    pointsCost: string;
    faceValue: string;
    faceCurrency: string;
    imageUrl: string;
    active: boolean;
    sortOrder: string;
}

// redemption_options constraints (spec 5.6).
const OPTION_CODE = /^[A-Z0-9_]{2,64}$/;
export const MAX_OPTION_TITLE = 255;
export const MAX_IMAGE_URL = 500;

/** New options start inactive, like the column default (`active DEFAULT FALSE`). */
export const emptyOptionForm = (): RedemptionOptionFormValues => ({
    code: '', title: '', description: '', pointsCost: '', faceValue: '', faceCurrency: 'UAH', imageUrl: '', active: false, sortOrder: '0',
});

export const optionToForm = (option: AdminRedemptionOptionDto): RedemptionOptionFormValues => ({
    code: option.code,
    title: option.title,
    description: option.description ?? '',
    pointsCost: String(option.pointsCost),
    faceValue: String(option.faceValue),
    faceCurrency: option.faceCurrency,
    imageUrl: option.imageUrl ?? '',
    active: option.active,
    sortOrder: String(option.sortOrder),
});

export function validateOptionForm(values: RedemptionOptionFormValues): FieldErrors<RedemptionOptionFormValues> {
    return compactErrors<RedemptionOptionFormValues>({
        code: matches(values.code, OPTION_CODE, 'optionCode'),
        title: requiredText(values.title, MAX_OPTION_TITLE),
        pointsCost: integerInRange(values.pointsCost, 1),
        faceValue: positiveDecimal(values.faceValue),
        faceCurrency: matches(values.faceCurrency, CURRENCY_CODE, 'currency'),
        imageUrl: httpsUrl(values.imageUrl, MAX_IMAGE_URL, false),
        sortOrder: integer(values.sortOrder),
    });
}

/** Builds the request from validated values (the backend normalizes `faceValue` to scale 2). */
export const toOptionRequest = (values: RedemptionOptionFormValues): UpsertRedemptionOptionRequest => ({
    code: values.code.trim(),
    title: values.title.trim(),
    description: blankToNull(values.description),
    pointsCost: parseInteger(values.pointsCost) ?? 0,
    faceValue: parseDecimal(values.faceValue) ?? 0,
    faceCurrency: values.faceCurrency.trim(),
    imageUrl: blankToNull(values.imageUrl),
    active: values.active,
    sortOrder: parseInteger(values.sortOrder) ?? 0,
});

/** Live `pointsCost / faceValue` while typing, or null until both are valid (spec 11.6). */
export function impliedPointsPerUnit(values: Pick<RedemptionOptionFormValues, 'pointsCost' | 'faceValue'>): number | null {
    const cost = parseInteger(values.pointsCost);
    const face = parseDecimal(values.faceValue);
    return cost !== null && cost > 0 && face !== null && face > 0 ? cost / face : null;
}
