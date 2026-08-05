import { aboutService } from '@/services';
import { updateAboutSchema } from '@/validators/about.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async () => {
  const data = await aboutService.getAboutContent();
  return apiSuccess(data);
});

export const PUT = withErrorHandler(async (req: Request) => {
  const body = await req.json();
  const input = updateAboutSchema.parse(body);

  const updated = await aboutService.updateAboutContent(input);
  return apiSuccess(updated);
});
