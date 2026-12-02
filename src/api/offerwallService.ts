import { apiRequest } from './client';
import type { OfferwallProviderDto, OfferwallUrlResponse } from '../types/offers';

export const offerwallService = {
    /** GET /api/v1/offerwall/providers — empty when no provider is enabled. */
    getProviders: (): Promise<OfferwallProviderDto[]> =>
        apiRequest<OfferwallProviderDto[]>('/api/v1/offerwall/providers'),

    /** GET /api/v1/offerwall/{provider} — per-user iframe URL; never cache it across users. */
    getOfferwallUrl: (provider: string): Promise<OfferwallUrlResponse> =>
        apiRequest<OfferwallUrlResponse>(`/api/v1/offerwall/${encodeURIComponent(provider)}`),
};
