import { homepageService } from '@/services';
import { updateHomepageSchema } from '@/validators/homepage.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async () => {
  const data = await homepageService.getHomepageContent();
  return apiSuccess(data);
});

export const PUT = withErrorHandler(async (req: Request) => {
  const body = await req.json();
  const input = updateHomepageSchema.parse(body);

  const updated = await homepageService.updateHomepageContent(input);
  return apiSuccess(updated);
});
