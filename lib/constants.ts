export const AUTH_COOKIE_NAME = 'ecell_admin_token';

// JWT Expiry in seconds (e.g. 7 days = 604800s)
export const JWT_EXPIRY_SECONDS = 7 * 24 * 60 * 60;
export const JWT_EXPIRY_STRING = '7d';

// Default secret key fallback for dev (in production set JWT_SECRET env var)
export const JWT_SECRET_KEY = process.env.JWT_SECRET || 'ecell-website-admin-jwt-secret-key-2026-secure-token';

export const DEFAULT_ADMIN_EMAIL = 'admin@ecell.com';
export const DEFAULT_ADMIN_PASSWORD = 'admin123';
