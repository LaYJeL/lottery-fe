import { apiRequest } from './client';
import type { PagedResponse } from '../types/common';
import type { OfferClickResponse, OfferDto } from '../types/offers';

export const offerService = {
    /** GET /api/v1/offers — fixed server order; `sort` is ignored by the backend. */
    listOffers: (page = 0, size = 20): Promise<PagedResponse<OfferDto>> => {
        const params = new URLSearchParams({ page: String(page), size: String(size) });
        return apiRequest<PagedResponse<OfferDto>>(`/api/v1/offers?${params.toString()}`);
    },

    /** POST /api/v1/offers/{id}/click — records a click and returns the tracking redirect URL. */
    clickOffer: (offerId: string): Promise<OfferClickResponse> =>
        apiRequest<OfferClickResponse>(`/api/v1/offers/${encodeURIComponent(offerId)}/click`, { method: 'POST' }),
};
