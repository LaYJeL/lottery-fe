import { apiRequest } from './client';
import { toQueryString } from './queryString';
import type { PagedResponse } from '../types/common';
import type { RedemptionStatus } from '../types/redemption';
import type { AdminRedemptionDto, ApproveRedemptionRequest, RejectRedemptionRequest } from '../types/admin';

const BASE = '/api/v1/admin/redemptions';

export const adminRedemptionService = {
    /** Voucher codes are masked in the list. */
    list: (params: { status?: RedemptionStatus; page?: number; size?: number }): Promise<PagedResponse<AdminRedemptionDto>> =>
        apiRequest<PagedResponse<AdminRedemptionDto>>(`${BASE}${toQueryString(params)}`),

    /** Full voucher code (the backend audits this read). */
    get: (id: string): Promise<AdminRedemptionDto> =>
        apiRequest<AdminRedemptionDto>(`${BASE}/${encodeURIComponent(id)}`),

    approve: (id: string, req: ApproveRedemptionRequest): Promise<AdminRedemptionDto> =>
        apiRequest<AdminRedemptionDto>(`${BASE}/${encodeURIComponent(id)}/approve`, { method: 'PUT', body: JSON.stringify(req) }),

    reject: (id: string, req: RejectRedemptionRequest): Promise<AdminRedemptionDto> =>
        apiRequest<AdminRedemptionDto>(`${BASE}/${encodeURIComponent(id)}/reject`, { method: 'PUT', body: JSON.stringify(req) }),
};
