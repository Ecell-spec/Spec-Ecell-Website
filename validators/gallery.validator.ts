import { z } from 'zod';

export const createGalleryItemSchema = z.object({
  imageUrl: z.string().min(1, 'Image URL is required'),
  caption: z.string().optional().or(z.literal('')),
  category: z.string().optional().or(z.literal('')),
  event: z.string().optional().or(z.literal('')),
  displayOrder: z.number().int().default(0),
});

export const updateGalleryItemSchema = createGalleryItemSchema.partial();

export const reorderGallerySchema = z.object({
  items: z.array(
    z.object({
      id: z.string().min(1),
      displayOrder: z.number().int(),
    })
  ),
});

export type CreateGalleryItemInput = z.infer<typeof createGalleryItemSchema>;
export type UpdateGalleryItemInput = z.infer<typeof updateGalleryItemSchema>;
export type ReorderGalleryInput = z.infer<typeof reorderGallerySchema>;
