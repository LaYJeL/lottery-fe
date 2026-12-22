import { apiRequest } from './client';
import type { GamificationSummaryDto } from '../types/gamification';

export const gamificationService = {
    getSummary: (): Promise<GamificationSummaryDto> =>
        apiRequest<GamificationSummaryDto>('/api/v1/gamification/me'),

    /** Counts today once, however often it is called; returns the updated summary. */
    checkIn: (): Promise<GamificationSummaryDto> =>
        apiRequest<GamificationSummaryDto>('/api/v1/gamification/check-in', { method: 'POST' }),
};
