import { EventItem, CreateEventDTO, UpdateEventDTO, EventStatus } from '@/types/event.types';
import { IBaseRepository, FindAllOptions, PaginatedResult } from './base.repository';

export interface IEventRepository extends IBaseRepository<EventItem, CreateEventDTO, UpdateEventDTO> {
  findBySlug(slug: string): Promise<EventItem | null>;
  getStats(): Promise<{ total: number; upcoming: number; live: number; completed: number; cancelled: number }>;
}

export function computeAutoStatus(dateStr: string, timeStr?: string, explicitStatus?: EventStatus): EventStatus {
  if (explicitStatus === 'CANCELLED') return 'CANCELLED';

  const todayStr = new Date().toISOString().split('T')[0];

  if (dateStr > todayStr) {
    return 'UPCOMING';
  } else if (dateStr === todayStr) {
    return 'LIVE';
  } else {
    return 'COMPLETED';
  }
}

const MOCK_EVENTS: EventItem[] = [];


export class MockEventRepository implements IEventRepository {
  private events: EventItem[] = [...MOCK_EVENTS];

  private applyAutoStatus(event: EventItem): EventItem {
    const computedStatus = computeAutoStatus(event.date, event.time, event.status);
    return { ...event, status: computedStatus };
  }

  async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<EventItem>> {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const search = options.search?.toLowerCase();

    let filtered = this.events.map((e) => this.applyAutoStatus(e));

    if (search) {
      filtered = filtered.filter(
        (e) =>
          e.title.toLowerCase().includes(search) ||
          e.description.toLowerCase().includes(search) ||
          e.venue.toLowerCase().includes(search)
      );
    }

    if (options.filter?.status) {
      filtered = filtered.filter((e) => e.status === options.filter?.status);
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const items = filtered.slice(startIndex, startIndex + limit);

    return { items, total, page, limit, totalPages };
  }

  async findById(id: string): Promise<EventItem | null> {
    const evt = this.events.find((e) => e.id === id);
    return evt ? this.applyAutoStatus(evt) : null;
  }

  async findBySlug(slug: string): Promise<EventItem | null> {
    const evt = this.events.find((e) => e.slug === slug);
    return evt ? this.applyAutoStatus(evt) : null;
  }

  async create(data: CreateEventDTO): Promise<EventItem> {
    const slug = data.slug || (data.title ? data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : `event-${Date.now()}`);
    const eventDate = data.date || new Date().toISOString().split('T')[0];
    const calculatedStatus = computeAutoStatus(eventDate, data.time, data.status);



    const newEvent: EventItem = {
      id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: data.title,
      slug,
      description: data.description || '',
      content: data.content || '',
      venue: data.venue || 'Campus Venue',
      date: data.date || new Date().toISOString().split('T')[0],
      time: data.time || '10:00 AM',

      registrationDeadline: data.registrationDeadline || data.date,
      status: calculatedStatus,
      capacity: data.capacity || 100,
      registeredCount: 0,
      bannerImage: data.bannerImage,
      isFeatured: data.isFeatured ?? false,
      seoTitle: data.seoTitle || `${data.title} | E-Cell Events`,
      metaDescription: data.metaDescription || data.description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.events.unshift(newEvent);
    return { ...newEvent };
  }

  async update(id: string, data: UpdateEventDTO): Promise<EventItem | null> {
    const index = this.events.findIndex((e) => e.id === id);
    if (index === -1) return null;

    const existing = this.events[index];
    const newDate = data.date || existing.date;
    const newTime = data.time || existing.time;
    const calculatedStatus = computeAutoStatus(newDate, newTime, data.status || existing.status);

    const updated: EventItem = {
      ...existing,
      ...data,
      status: calculatedStatus,
      updatedAt: new Date().toISOString(),
    };

    this.events[index] = updated;
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = this.events.length;
    this.events = this.events.filter((e) => e.id !== id);
    return this.events.length < initialLength;
  }

  async getStats(): Promise<{ total: number; upcoming: number; live: number; completed: number; cancelled: number }> {
    const processed = this.events.map((e) => this.applyAutoStatus(e));
    const total = processed.length;
    const upcoming = processed.filter((e) => e.status === 'UPCOMING').length;
    const live = processed.filter((e) => e.status === 'LIVE').length;
    const completed = processed.filter((e) => e.status === 'COMPLETED').length;
    const cancelled = processed.filter((e) => e.status === 'CANCELLED').length;
    return { total, upcoming, live, completed, cancelled };
  }
}
