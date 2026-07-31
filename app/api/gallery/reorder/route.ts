import { galleryService } from '@/services';
import { reorderGallerySchema } from '@/validators/gallery.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const PUT = withErrorHandler(async (req: Request) => {
  const body = await req.json();
  const input = reorderGallerySchema.parse(body);

  await galleryService.reorderImages(input);
  return apiSuccess({ message: 'Gallery images reordered successfully' });
});
