import type { UserUpdateRequest } from '../types/user';

export interface ProfileFormData {
    firstName: string;
    lastName: string;
    middleName: string;
    phoneNumber: string;
    country: string;
    displayName: string;
    birthDate: string;
}

const ISO_COUNTRY_CODE = /^[A-Z]{2}$/;

/** ISO-3166 alpha-2 code or '' (legacy free-text names are not valid codes; spec 4.9). */
export function toCountryCode(value: string | null | undefined): string {
    return value && ISO_COUNTRY_CODE.test(value) ? value : '';
}

/**
 * PUT /users/me body. The phone is sent only when it actually changed, because
 * a phone change requires recent re-authentication (spec 4.8 step 7).
 */
export function buildProfileUpdate(form: ProfileFormData, currentPhone: string | null | undefined): UserUpdateRequest {
    const { phoneNumber, ...rest } = form;
    return phoneNumber !== (currentPhone ?? '') ? { ...rest, phoneNumber } : rest;
}
