import { apiRequest } from './client';
import type { AdminNetworkDto, CreateNetworkRequest, UpdateNetworkRequest } from '../types/admin';

const BASE = '/api/v1/admin/networks';

export const adminNetworkService = {
    list: (): Promise<AdminNetworkDto[]> => apiRequest<AdminNetworkDto[]>(BASE),

    create: (req: CreateNetworkRequest): Promise<AdminNetworkDto> =>
        apiRequest<AdminNetworkDto>(BASE, { method: 'POST', body: JSON.stringify(req) }),

    update: (id: string, req: UpdateNetworkRequest): Promise<AdminNetworkDto> =>
        apiRequest<AdminNetworkDto>(`${BASE}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(req) }),
};
