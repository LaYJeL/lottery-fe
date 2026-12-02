/** A fresh `X-Idempotency-Key` value (UUID v4). */
export const newIdempotencyKey = (): string => crypto.randomUUID();
