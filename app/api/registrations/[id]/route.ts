import { registrationService } from '@/services';
import { updateRegistrationSchema } from '@/validators/registration.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async (_req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const reg = await registrationService.getRegistrationById(id);
  return apiSuccess(reg);
});

export const PUT = withErrorHandler(async (req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const body = await req.json();
  const input = updateRegistrationSchema.parse(body);

  const updated = await registrationService.updateRegistration(id, input);
  return apiSuccess(updated);
});

export const DELETE = withErrorHandler(async (_req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  await registrationService.deleteRegistration(id);
  return apiSuccess({ message: `Registration '${id}' deleted successfully` });
});
