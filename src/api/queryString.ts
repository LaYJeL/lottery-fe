/** Builds a query string from defined params only (undefined/null are skipped). */
export function toQueryString(params: Record<string, string | number | boolean | undefined | null>): string {
    const search = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== '') {
            search.set(name, String(value));
        }
    }
    const query = search.toString();
    return query ? `?${query}` : '';
}
