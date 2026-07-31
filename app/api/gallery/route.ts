import { galleryService } from '@/services';
import { createGalleryItemSchema } from '@/validators/gallery.validator';
import { paginationSchema } from '@/validators/common.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async (req: Request) => {
  const { searchParams } = new URL(req.url);
  const query = paginationSchema.parse(Object.fromEntries(searchParams));

  const category = searchParams.get('category');
  const event = searchParams.get('event');

  const result = await galleryService.getAllImages({
    page: query.page,
    limit: query.limit,
    search: query.search,
    filter: {
      ...(category ? { category } : {}),
      ...(event ? { event } : {}),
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
  const input = createGalleryItemSchema.parse(body);

  const item = await galleryService.addImage(input);
  return apiSuccess(item, undefined, 201);
});
