/** True only for absolute `https:` URLs; false on any parse error. */
export function isHttpsUrl(value: string): boolean {
    try {
        return new URL(value).protocol === 'https:';
    } catch {
        return false;
    }
}
