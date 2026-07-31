import { registrationService } from '@/services';
import { createRegistrationSchema } from '@/validators/registration.validator';
import { paginationSchema } from '@/validators/common.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async (req: Request) => {
  const { searchParams } = new URL(req.url);
  const query = paginationSchema.parse(Object.fromEntries(searchParams));

  const eventId = searchParams.get('eventId');
  const status = searchParams.get('status');

  const result = await registrationService.getAllRegistrations({
    page: query.page,
    limit: query.limit,
    search: query.search,
    filter: {
      ...(eventId ? { eventId } : {}),
      ...(status ? { status } : {}),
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
  const input = createRegistrationSchema.parse(body);

  const registration = await registrationService.registerStudent(input);
  return apiSuccess(registration, undefined, 201);
});
