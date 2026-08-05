import { loginSchema } from '@/validators/auth.validator';
import { authService } from '@/services';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';
import { setAuthCookie } from '@/lib/jwt';

export const POST = withErrorHandler(async (req: Request) => {
  const body = await req.json();
  const credentials = loginSchema.parse(body);

  const session = await authService.login(credentials);

  // Set HttpOnly cookie for web browser session
  await setAuthCookie(session.token);

  return apiSuccess(session, undefined, 200);
});
