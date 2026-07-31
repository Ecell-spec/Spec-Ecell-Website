export interface GalleryItem {
  id: string;
  imageUrl: string;
  caption: string;
  category: string;
  event?: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGalleryItemDTO {
  imageUrl: string;
  caption?: string;
  category?: string;
  event?: string;
  displayOrder?: number;
}

export interface UpdateGalleryItemDTO {
  imageUrl?: string;
  caption?: string;
  category?: string;
  event?: string;
  displayOrder?: number;
}

export interface ReorderGalleryDTO {
  items: { id: string; displayOrder: number }[];
}
