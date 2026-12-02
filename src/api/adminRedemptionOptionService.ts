import { apiRequest } from './client';
import type { AdminRedemptionOptionDto, UpsertRedemptionOptionRequest } from '../types/admin';

const BASE = '/api/v1/admin/redemption-options';

export const adminRedemptionOptionService = {
    list: (): Promise<AdminRedemptionOptionDto[]> => apiRequest<AdminRedemptionOptionDto[]>(BASE),

    create: (req: UpsertRedemptionOptionRequest): Promise<AdminRedemptionOptionDto> =>
        apiRequest<AdminRedemptionOptionDto>(BASE, { method: 'POST', body: JSON.stringify(req) }),

    /** `req.code` must equal the existing code (immutable). */
    update: (id: string, req: UpsertRedemptionOptionRequest): Promise<AdminRedemptionOptionDto> =>
        apiRequest<AdminRedemptionOptionDto>(`${BASE}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(req) }),
};
