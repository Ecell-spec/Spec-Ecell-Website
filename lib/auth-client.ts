import { auth, isFirebaseConfigured } from './firebase';
import { signInWithEmailAndPassword, signOut as fbSignOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { AUTH_COOKIE_NAME, JWT_EXPIRY_SECONDS, DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD } from './constants';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
}

function setCookie(name: string, value: string, maxAgeSeconds: number) {
  if (typeof document !== 'undefined') {
    document.cookie = `${name}=${value}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
  }
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[2]) : null;
}

function deleteCookie(name: string) {
  if (typeof document !== 'undefined') {
    document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  }
}

export async function signIn(email: string, password: string): Promise<{ success: boolean; error?: string }> {
  if (isFirebaseConfigured) {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Set a local cookie to help block layout flash before firebase auth state loads
      setCookie('ecell_fb_auth', 'true', JWT_EXPIRY_SECONDS);
      return { success: true };
    } catch (e: any) {
      console.error('Firebase Auth Login failed:', e);
      return { success: false, error: e.message || 'Authentication failed.' };
    }
  } else {
    // Mock Mode
    if (email === DEFAULT_ADMIN_EMAIL && password === DEFAULT_ADMIN_PASSWORD) {
      setCookie(AUTH_COOKIE_NAME, 'mock_token_admin', JWT_EXPIRY_SECONDS);
      return { success: true };
    }
    return { success: false, error: 'Invalid email or password.' };
  }
}

export async function signOut(): Promise<void> {
  if (isFirebaseConfigured) {
    try {
      await fbSignOut(auth);
    } catch (e) {
      console.error('Firebase Auth Logout failed:', e);
    }
    deleteCookie('ecell_fb_auth');
  } else {
    deleteCookie(AUTH_COOKIE_NAME);
  }
}

export function subscribeToAuth(callback: (user: AdminUser | null, loading: boolean) => void): () => void {
  if (isFirebaseConfigured) {
    const unsubscribe = onAuthStateChanged(auth, (fbUser: FirebaseUser | null) => {
      if (fbUser) {
        callback(
          {
            id: fbUser.uid,
            email: fbUser.email || '',
            name: fbUser.displayName || 'Admin User',
          },
          false
        );
      } else {
        callback(null, false);
      }
    });
    return unsubscribe;
  } else {
    // Mock Mode
    const token = getCookie(AUTH_COOKIE_NAME);
    if (token) {
      callback(
        {
          id: 'usr_admin_001',
          email: DEFAULT_ADMIN_EMAIL,
          name: 'E-Cell Executive Admin',
        },
        false
      );
    } else {
      callback(null, false);
    }
    // Return dummy unsubscribe
    return () => {};
  }
}

export function isAuthenticatedFast(): boolean {
  if (typeof window === 'undefined') return false;
  if (isFirebaseConfigured) {
    return getCookie('ecell_fb_auth') === 'true';
  } else {
    return !!getCookie(AUTH_COOKIE_NAME);
  }
}
