import { teamService } from '@/services';
import { createTeamMemberSchema } from '@/validators/team.validator';
import { paginationSchema } from '@/validators/common.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async (req: Request) => {
  const { searchParams } = new URL(req.url);
  const query = paginationSchema.parse(Object.fromEntries(searchParams));

  const department = searchParams.get('department');

  const result = await teamService.getAllMembers({
    page: query.page,
    limit: query.limit,
    search: query.search,
    filter: {
      ...(department ? { department } : {}),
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
  const input = createTeamMemberSchema.parse(body);

  const member = await teamService.createMember(input);
  return apiSuccess(member, undefined, 201);
});
