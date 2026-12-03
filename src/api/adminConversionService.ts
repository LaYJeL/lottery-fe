import { apiRequest } from './client';
import { toQueryString } from './queryString';
import type { PagedResponse } from '../types/common';
import type { ConversionStatus } from '../types/points';
import type { AdminConversionDto, ReviewConversionRequest } from '../types/admin';

const BASE = '/api/v1/admin/conversions';

export const adminConversionService = {
    /** `needsReview=true` ⇒ status UNDER_REVIEW or review_required. */
    list: (params: { status?: ConversionStatus; needsReview?: boolean; page?: number; size?: number }): Promise<PagedResponse<AdminConversionDto>> =>
        apiRequest<PagedResponse<AdminConversionDto>>(`${BASE}${toQueryString(params)}`),

    review: (id: string, req: ReviewConversionRequest): Promise<AdminConversionDto> =>
        apiRequest<AdminConversionDto>(`${BASE}/${encodeURIComponent(id)}/review`, { method: 'PUT', body: JSON.stringify(req) }),
};
