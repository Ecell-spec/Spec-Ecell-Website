import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { JwtPayload } from '@/types/auth.types';
import { AUTH_COOKIE_NAME, JWT_EXPIRY_SECONDS, JWT_SECRET_KEY } from './constants';

const getSecretKey = () => new TextEncoder().encode(JWT_SECRET_KEY);

/**
 * Signs a JWT token with user payload
 */
export async function signJwt(payload: Omit<JwtPayload, 'iat' | 'exp'>): Promise<string> {
  const secret = getSecretKey();
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${JWT_EXPIRY_SECONDS}s`)
    .sign(secret);
}

/**
 * Verifies a JWT token and returns payload if valid
 */
export async function verifyJwt(token: string): Promise<JwtPayload | null> {
  try {
    const secret = getSecretKey();
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as JwtPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Sets the Auth JWT in HttpOnly cookie (for Server Actions / Route Handlers)
 */
export async function setAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: JWT_EXPIRY_SECONDS,
    path: '/',
  });
}

/**
 * Clears the Auth JWT cookie
 */
export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });
}

/**
 * Retrieves token from HTTP cookie in server context
 */
export async function getAuthTokenFromCookies(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIE_NAME)?.value;
}
