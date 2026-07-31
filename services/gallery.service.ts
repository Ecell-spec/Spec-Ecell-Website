import { IGalleryRepository } from '@/repositories/gallery.repository';
import { CreateGalleryItemDTO, UpdateGalleryItemDTO, ReorderGalleryDTO, GalleryItem } from '@/types/gallery.types';
import { FindAllOptions, PaginatedResult } from '@/repositories/base.repository';
import { NotFoundError } from '@/lib/error-handler';

export class GalleryService {
  constructor(private galleryRepo: IGalleryRepository) {}

  async getAllImages(options?: FindAllOptions): Promise<PaginatedResult<GalleryItem>> {
    return this.galleryRepo.findAll(options);
  }

  async getImageById(id: string): Promise<GalleryItem> {
    const item = await this.galleryRepo.findById(id);
    if (!item) {
      throw new NotFoundError(`Gallery image '${id}' not found`);
    }
    return item;
  }

  async addImage(data: CreateGalleryItemDTO): Promise<GalleryItem> {
    return this.galleryRepo.create(data);
  }

  async updateImage(id: string, data: UpdateGalleryItemDTO): Promise<GalleryItem> {
    await this.getImageById(id);
    const updated = await this.galleryRepo.update(id, data);
    if (!updated) {
      throw new NotFoundError(`Failed to update gallery image '${id}'`);
    }
    return updated;
  }

  async deleteImage(id: string): Promise<boolean> {
    await this.getImageById(id);
    return this.galleryRepo.delete(id);
  }

  async reorderImages(dto: ReorderGalleryDTO): Promise<boolean> {
    return this.galleryRepo.reorder(dto);
  }
}
