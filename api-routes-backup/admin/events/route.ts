import { eventService } from '@/services';
import { createEventSchema } from '@/validators/event.validator';
import { paginationSchema } from '@/validators/common.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async (req: Request) => {
  const { searchParams } = new URL(req.url);
  const query = paginationSchema.parse(Object.fromEntries(searchParams));

  const result = await eventService.getAllEvents({
    page: query.page,
    limit: query.limit,
    search: query.search,
    filter: {
      ...(searchParams.get('status') ? { status: searchParams.get('status') } : {}),
    },
  });

  return apiSuccess(result.items, {
    page: result.page,
    limit: result.limit,
    total: result.total,
    totalPages: result.totalPages,
  });
});

export const POST = withErrorHandler(async (req: Request) => {
  const body = await req.json();
  const input = createEventSchema.parse(body);

  const event = await eventService.createEvent(input);
  return apiSuccess(event, undefined, 201);
});
