import { apiRequest } from './client';
import { toQueryString } from './queryString';
import type { PagedResponse } from '../types/common';
import type { AdminOfferDto, CreateOfferRequest, UpdateOfferRequest } from '../types/admin';

const BASE = '/api/v1/admin/offers';

export const adminOfferService = {
    list: (params: { networkId?: string; page?: number; size?: number }): Promise<PagedResponse<AdminOfferDto>> =>
        apiRequest<PagedResponse<AdminOfferDto>>(`${BASE}${toQueryString(params)}`),

    create: (req: CreateOfferRequest): Promise<AdminOfferDto> =>
        apiRequest<AdminOfferDto>(BASE, { method: 'POST', body: JSON.stringify(req) }),

    update: (id: string, req: UpdateOfferRequest): Promise<AdminOfferDto> =>
        apiRequest<AdminOfferDto>(`${BASE}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(req) }),
};
