/** Request header carrying the idempotency key of a financial mutation (spec 8.1). */
export const IDEMPOTENCY_HEADER = 'X-Idempotency-Key';

const UUID_BYTES = 16;

/**
 * UUID v4 from `crypto.getRandomValues`, for insecure contexts (plain http on a
 * non-localhost host) where `crypto.randomUUID` is not defined.
 */
export function randomUuidV4(): string {
    const bytes = crypto.getRandomValues(new Uint8Array(UUID_BYTES));
    bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
    bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 4122 variant
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** A fresh `X-Idempotency-Key` value (UUID v4). */
export const newIdempotencyKey = (): string =>
    typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : randomUuidV4();
