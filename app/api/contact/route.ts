import { contactService } from '@/services';
import { createContactSchema } from '@/validators/contact.validator';
import { paginationSchema } from '@/validators/common.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async (req: Request) => {
  const { searchParams } = new URL(req.url);
  const query = paginationSchema.parse(Object.fromEntries(searchParams));

  const status = searchParams.get('status');

  const result = await contactService.getAllMessages({
    page: query.page,
    limit: query.limit,
    search: query.search,
    filter: {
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
  const input = createContactSchema.parse(body);

  const message = await contactService.submitMessage(input);
  return apiSuccess(message, undefined, 201);
});
