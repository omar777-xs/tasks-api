// Token lifetimes, in one place (used by app.module.ts and the refresh-token store).
// A short access token limits how long a stolen one works; the refresh token renews it.
export const ACCESS_TOKEN_TTL = '15m';
export const REFRESH_TOKEN_TTL = '7d'; // one refresh token, if the app is not opened for a week
export const SIGN_IN_MAX_AGE = '30d'; // a sign-in ends after 30 days, however often it refreshes
export const SIGN_IN_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
