import { apiRequest } from './client';
import type { PagedResponse } from '../types/common';
import type { ConversionDto, LedgerEntryDto, PointsBalanceDto } from '../types/points';

const pagedQuery = (page: number, size: number): string =>
    new URLSearchParams({ page: String(page), size: String(size), sort: 'createdAt,desc' }).toString();

export const pointsService = {
    getBalance: (): Promise<PointsBalanceDto> =>
        apiRequest<PointsBalanceDto>('/api/v1/points/balance'),

    getLedger: (page = 0, size = 20): Promise<PagedResponse<LedgerEntryDto>> =>
        apiRequest<PagedResponse<LedgerEntryDto>>(`/api/v1/points/ledger?${pagedQuery(page, size)}`),

    getConversions: (page = 0, size = 20): Promise<PagedResponse<ConversionDto>> =>
        apiRequest<PagedResponse<ConversionDto>>(`/api/v1/points/conversions?${pagedQuery(page, size)}`),
};
