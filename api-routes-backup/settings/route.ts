import { settingsService } from '@/services';
import { updateSettingsSchema } from '@/validators/settings.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async () => {
  const settings = await settingsService.getSettings();
  return apiSuccess(settings);
});

export const PUT = withErrorHandler(async (req: Request) => {
  const body = await req.json();
  const input = updateSettingsSchema.parse(body);

  const updated = await settingsService.updateSettings(input);
  return apiSuccess(updated);
});
