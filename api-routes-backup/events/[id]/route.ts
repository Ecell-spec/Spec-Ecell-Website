import { eventService } from '@/services';
import { updateEventSchema } from '@/validators/event.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async (_req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const event = await eventService.getEventById(id);
  return apiSuccess(event);
});

export const PUT = withErrorHandler(async (req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const body = await req.json();
  const input = updateEventSchema.parse(body);

  const updated = await eventService.updateEvent(id, input);
  return apiSuccess(updated);
});

export const DELETE = withErrorHandler(async (_req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  await eventService.deleteEvent(id);
  return apiSuccess({ message: `Event '${id}' deleted successfully` });
});
