import { authService } from '@/services';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler, UnauthorizedError } from '@/lib/error-handler';
import { getAuthTokenFromCookies } from '@/lib/jwt';

export const GET = withErrorHandler(async () => {
  const token = await getAuthTokenFromCookies();
  if (!token) {
    throw new UnauthorizedError('No authentication token found');
  }

  const user = await authService.validateSession(token);
  return apiSuccess(user, undefined, 200);
});
