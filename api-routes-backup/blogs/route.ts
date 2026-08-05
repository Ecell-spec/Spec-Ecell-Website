import { blogService } from '@/services';
import { createBlogSchema } from '@/validators/blog.validator';
import { paginationSchema } from '@/validators/common.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async (req: Request) => {
  const { searchParams } = new URL(req.url);
  const query = paginationSchema.parse(Object.fromEntries(searchParams));

  const status = searchParams.get('status');
  const category = searchParams.get('category');

  const result = await blogService.getAllBlogs({
    page: query.page,
    limit: query.limit,
    search: query.search,
    filter: {
      ...(status ? { status } : {}),
      ...(category ? { category } : {}),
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
  const input = createBlogSchema.parse(body);

  const blog = await blogService.createBlog(input);
  return apiSuccess(blog, undefined, 201);
});
