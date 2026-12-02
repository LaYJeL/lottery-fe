// Offers and offerwall contract (spec 9.2 / 11.3).

export interface OfferDto { id: string; networkCode: string; title: string; description: string | null;
    imageUrl: string | null; rewardPoints: number; countryCodes: string[]; }
export interface OfferClickResponse { clickId: string; redirectUrl: string; }
export interface OfferwallProviderDto { provider: string; name: string; }
export interface OfferwallUrlResponse { provider: string; url: string; }
