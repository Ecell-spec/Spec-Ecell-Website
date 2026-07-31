import { contactService } from '@/services';
import { updateContactSchema } from '@/validators/contact.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async (_req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const message = await contactService.getMessageById(id);
  return apiSuccess(message);
});

export const PUT = withErrorHandler(async (req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const body = await req.json();
  const input = updateContactSchema.parse(body);

  const updated = await contactService.updateMessageStatus(id, input);
  return apiSuccess(updated);
});

export const DELETE = withErrorHandler(async (_req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  await contactService.deleteMessage(id);
  return apiSuccess({ message: `Contact message '${id}' deleted successfully` });
});
