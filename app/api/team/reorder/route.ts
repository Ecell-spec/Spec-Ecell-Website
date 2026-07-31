import { teamService } from '@/services';
import { reorderTeamSchema } from '@/validators/team.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const PUT = withErrorHandler(async (req: Request) => {
  const body = await req.json();
  const input = reorderTeamSchema.parse(body);

  await teamService.reorderMembers(input);
  return apiSuccess({ message: 'Team display orders reordered successfully' });
});
