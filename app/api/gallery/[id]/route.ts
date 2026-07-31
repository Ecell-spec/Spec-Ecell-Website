import { galleryService } from '@/services';
import { updateGalleryItemSchema } from '@/validators/gallery.validator';
import { apiSuccess } from '@/lib/api-response';
import { withErrorHandler } from '@/lib/error-handler';

export const GET = withErrorHandler(async (_req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const item = await galleryService.getImageById(id);
  return apiSuccess(item);
});

export const PUT = withErrorHandler(async (req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  const body = await req.json();
  const input = updateGalleryItemSchema.parse(body);

  const updated = await galleryService.updateImage(id, input);
  return apiSuccess(updated);
});

export const DELETE = withErrorHandler(async (_req: Request, context: { params: Promise<{ id: string }> }) => {
  const { id } = await context.params;
  await galleryService.deleteImage(id);
  return apiSuccess({ message: `Gallery image '${id}' deleted successfully` });
});
