// Shared API shapes (spec 9.1 / 11.3).

export interface PageMeta { size: number; number: number; totalElements: number; totalPages: number; }
export interface PagedResponse<T> { content: T[]; page: PageMeta; }
/** `timestamp` is a zone-less LocalDateTime on the backend — never parse it. */
export interface ErrorResponse { timestamp: string; status: number; error: string; message: string; path: string; }
