import { apiRequest } from './client';
import type { AdminPhoneVerificationDto, PhoneVerificationOverrideRequest } from '../types/admin';

export const adminUserService = {
    /** Audited admin override of the phone-verification flag (reason required). */
    setPhoneVerification: (userId: string, req: PhoneVerificationOverrideRequest): Promise<AdminPhoneVerificationDto> =>
        apiRequest<AdminPhoneVerificationDto>(`/api/v1/admin/users/${encodeURIComponent(userId)}/phone-verification`, {
            method: 'PUT',
            body: JSON.stringify(req),
        }),
};
