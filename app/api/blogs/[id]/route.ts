import { blogService } from '@/services';
import { updateBlogSchema } from '@/validators/blog.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async (_req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const blog = await blogService.getBlogById(id);
  return apiSuccess(blog);
});

export const PUT = withErrorHandler(async (req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const body = await req.json();
  const input = updateBlogSchema.parse(body);

  const updated = await blogService.updateBlog(id, input);
  return apiSuccess(updated);
});

export const DELETE = withErrorHandler(async (_req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  await blogService.deleteBlog(id);
  return apiSuccess({ message: `Blog post '${id}' deleted successfully` });
});
