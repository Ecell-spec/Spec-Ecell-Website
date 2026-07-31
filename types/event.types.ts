export type EventStatus = 'UPCOMING' | 'LIVE' | 'COMPLETED' | 'CANCELLED';

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  content?: string;
  venue: string;
  date: string;
  time: string;
  registrationDeadline?: string;
  status: EventStatus;
  capacity?: number;
  registeredCount: number;
  bannerImage?: string;
  isFeatured: boolean;
  seoTitle?: string;
  metaDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventDTO {
  title: string;
  slug?: string;
  description?: string;
  content?: string;
  venue?: string;
  date?: string;
  time?: string;
  registrationDeadline?: string;
  status?: EventStatus;
  capacity?: number;
  bannerImage?: string;
  isFeatured?: boolean;
  seoTitle?: string;
  metaDescription?: string;
}

export interface UpdateEventDTO {
  title?: string;
  slug?: string;
  description?: string;
  content?: string;
  venue?: string;
  date?: string;
  time?: string;
  registrationDeadline?: string;
  status?: EventStatus;
  capacity?: number;
  registeredCount?: number;
  bannerImage?: string;
  isFeatured?: boolean;
  seoTitle?: string;
  metaDescription?: string;
}
