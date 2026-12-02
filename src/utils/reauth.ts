import keycloak from '../keycloak';

/** Default window the backend accepts for sensitive actions (spec 8.2: `auth_time` <= 5 min). */
const DEFAULT_MAX_AUTH_AGE_SECONDS = 300;

/** True when the user authenticated (entered credentials) within `maxAgeSeconds`. */
export function isRecentAuth(maxAgeSeconds = DEFAULT_MAX_AUTH_AGE_SECONDS): boolean {
    const authTime: unknown = keycloak.tokenParsed?.auth_time;
    if (typeof authTime !== 'number') {
        return false;
    }
    return Date.now() / 1000 - authTime <= maxAgeSeconds;
}

/** Forces a fresh Keycloak login and returns to the current page. */
export function requestReauth(): void {
    void keycloak.login({ prompt: 'login', redirectUri: window.location.href });
}
