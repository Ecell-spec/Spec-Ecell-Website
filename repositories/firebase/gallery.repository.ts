import { FirestoreBaseRepository } from './base.repository';
import { GalleryItem, CreateGalleryItemDTO, UpdateGalleryItemDTO, ReorderGalleryDTO } from '@/types/gallery.types';
import { IGalleryRepository } from '../gallery.repository';
import { FindAllOptions, PaginatedResult } from '../base.repository';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

export class FirestoreGalleryRepository
  extends FirestoreBaseRepository<GalleryItem, CreateGalleryItemDTO, UpdateGalleryItemDTO>
  implements IGalleryRepository
{
  constructor() {
    super('gallery', 'gal');
  }

  override async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<GalleryItem>> {
    let items = await this.getAllRaw();

    // Sort by displayOrder ascending
    items.sort((a, b) => a.displayOrder - b.displayOrder);

    const search = options.search?.toLowerCase();
    if (search) {
      items = items.filter(
        (g) =>
          g.caption.toLowerCase().includes(search) ||
          g.category.toLowerCase().includes(search) ||
          (g.event && g.event.toLowerCase().includes(search))
      );
    }

    if (options.filter?.category) {
      items = items.filter((g) => g.category === options.filter?.category);
    }

    if (options.filter?.event) {
      items = items.filter((g) => g.event === options.filter?.event);
    }

    const page = options.page || 1;
    const limit = options.limit || 10;
    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginatedItems = items.slice(startIndex, startIndex + limit);

    return { items: paginatedItems, total, page, limit, totalPages };
  }

  override async create(data: CreateGalleryItemDTO): Promise<GalleryItem> {
    const raw = await this.getAllRaw();
    const maxOrder = raw.length > 0 ? Math.max(...raw.map((g) => g.displayOrder)) : 0;

    const newItem = {
      ...data,
      caption: data.caption || '',
      category: data.category || 'General',
      event: data.event || 'General',
      displayOrder: data.displayOrder ?? maxOrder + 1,
    };

    return super.create(newItem as any);
  }

  async reorder(dto: ReorderGalleryDTO): Promise<boolean> {
    try {
      const promises = dto.items.map((item) => {
        const docRef = doc(db, 'gallery', item.id);
        return updateDoc(docRef, {
          displayOrder: item.displayOrder,
          updatedAt: new Date().toISOString(),
        });
      });
      await Promise.all(promises);
      return true;
    } catch (e) {
      console.error('Error reordering gallery in Firestore', e);
      return false;
    }
  }
}
