import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';
import { clearAuthCookie } from '@/lib/jwt';

export const POST = withErrorHandler(async () => {
  await clearAuthCookie();
  return apiSuccess({ message: 'Logged out successfully' }, undefined, 200);
});
