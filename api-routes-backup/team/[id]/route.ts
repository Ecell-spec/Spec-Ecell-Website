import { teamService } from '@/services';
import { updateTeamMemberSchema } from '@/validators/team.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async (_req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const member = await teamService.getMemberById(id);
  return apiSuccess(member);
});

export const PUT = withErrorHandler(async (req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const body = await req.json();
  const input = updateTeamMemberSchema.parse(body);

  const updated = await teamService.updateMember(id, input);
  return apiSuccess(updated);
});

export const DELETE = withErrorHandler(async (_req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  await teamService.deleteMember(id);
  return apiSuccess({ message: `Team member '${id}' deleted successfully` });
});
