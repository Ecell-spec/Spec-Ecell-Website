import { GalleryItem, CreateGalleryItemDTO, UpdateGalleryItemDTO, ReorderGalleryDTO } from '@/types/gallery.types';
import { IBaseRepository, FindAllOptions, PaginatedResult } from './base.repository';

export interface IGalleryRepository extends IBaseRepository<GalleryItem, CreateGalleryItemDTO, UpdateGalleryItemDTO> {
  reorder(dto: ReorderGalleryDTO): Promise<boolean>;
}

const MOCK_GALLERY: GalleryItem[] = [];


export class MockGalleryRepository implements IGalleryRepository {
  private gallery: GalleryItem[] = [...MOCK_GALLERY];

  async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<GalleryItem>> {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const search = options.search?.toLowerCase();

    let filtered = [...this.gallery].sort((a, b) => a.displayOrder - b.displayOrder);

    if (search) {
      filtered = filtered.filter(
        (g) =>
          g.caption.toLowerCase().includes(search) ||
          g.category.toLowerCase().includes(search) ||
          (g.event && g.event.toLowerCase().includes(search))
      );
    }

    if (options.filter?.category) {
      filtered = filtered.filter((g) => g.category === options.filter?.category);
    }

    if (options.filter?.event) {
      filtered = filtered.filter((g) => g.event === options.filter?.event);
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const items = filtered.slice(startIndex, startIndex + limit);

    return { items, total, page, limit, totalPages };
  }

  async findById(id: string): Promise<GalleryItem | null> {
    const item = this.gallery.find((g) => g.id === id);
    return item ? { ...item } : null;
  }

  async create(data: CreateGalleryItemDTO): Promise<GalleryItem> {
    const maxOrder = this.gallery.length > 0 ? Math.max(...this.gallery.map((g) => g.displayOrder)) : 0;
    const newItem: GalleryItem = {
      id: `gal_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      imageUrl: data.imageUrl,
      caption: data.caption || '',
      category: data.category || 'General',

      event: data.event || 'General',
      displayOrder: data.displayOrder ?? maxOrder + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.gallery.push(newItem);
    return { ...newItem };
  }

  async update(id: string, data: UpdateGalleryItemDTO): Promise<GalleryItem | null> {
    const index = this.gallery.findIndex((g) => g.id === id);
    if (index === -1) return null;

    const existing = this.gallery[index];
    const updated: GalleryItem = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    this.gallery[index] = updated;
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = this.gallery.length;
    this.gallery = this.gallery.filter((g) => g.id !== id);
    return this.gallery.length < initialLength;
  }

  async reorder(dto: ReorderGalleryDTO): Promise<boolean> {
    for (const item of dto.items) {
      const target = this.gallery.find((g) => g.id === item.id);
      if (target) {
        target.displayOrder = item.displayOrder;
        target.updatedAt = new Date().toISOString();
      }
    }
    return true;
  }
}
