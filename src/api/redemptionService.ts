import { apiRequest } from './client';
import { IDEMPOTENCY_HEADER } from '../utils/idempotency';
import type { PagedResponse } from '../types/common';
import type {
    CreateRedemptionRequest,
    RedemptionDto,
    RedemptionEligibilityDto,
    RedemptionOptionDto,
} from '../types/redemption';

export const redemptionService = {
    getOptions: (): Promise<RedemptionOptionDto[]> =>
        apiRequest<RedemptionOptionDto[]>('/api/v1/redemption-options'),

    getEligibility: (): Promise<RedemptionEligibilityDto> =>
        apiRequest<RedemptionEligibilityDto>('/api/v1/redemptions/eligibility'),

    /** Reuse the same `idempotencyKey` for every retry of one submission (spec 8.1). */
    createRedemption: (req: CreateRedemptionRequest, idempotencyKey: string): Promise<RedemptionDto> =>
        apiRequest<RedemptionDto>('/api/v1/redemptions', {
            method: 'POST',
            headers: { [IDEMPOTENCY_HEADER]: idempotencyKey },
            body: JSON.stringify(req),
        }),

    getMyRedemptions: (page = 0, size = 20): Promise<PagedResponse<RedemptionDto>> => {
        const params = new URLSearchParams({ page: String(page), size: String(size) });
        return apiRequest<PagedResponse<RedemptionDto>>(`/api/v1/redemptions?${params.toString()}`);
    },

    cancelRedemption: (id: string): Promise<RedemptionDto> =>
        apiRequest<RedemptionDto>(`/api/v1/redemptions/${encodeURIComponent(id)}/cancel`, { method: 'POST' }),
};
