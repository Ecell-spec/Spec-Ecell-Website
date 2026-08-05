import { FirestoreBaseRepository } from './base.repository';
import { EventItem, CreateEventDTO, UpdateEventDTO } from '@/types/event.types';
import { IEventRepository, computeAutoStatus } from '../event.repository';
import { FindAllOptions, PaginatedResult } from '../base.repository';

export class FirestoreEventRepository
  extends FirestoreBaseRepository<EventItem, CreateEventDTO, UpdateEventDTO>
  implements IEventRepository
{
  constructor() {
    super('events', 'evt');
  }

  private applyAutoStatus(event: EventItem): EventItem {
    const computedStatus = computeAutoStatus(event.date, event.time, event.status);
    return { ...event, status: computedStatus };
  }

  override async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<EventItem>> {
    let events = await this.getAllRaw();
    events = events.map((e) => this.applyAutoStatus(e));

    // Sort by event date (upcoming/newest first)
    events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const search = options.search?.toLowerCase();
    if (search) {
      events = events.filter(
        (e) =>
          e.title.toLowerCase().includes(search) ||
          e.description.toLowerCase().includes(search) ||
          e.venue.toLowerCase().includes(search)
      );
    }

    if (options.filter?.status) {
      events = events.filter((e) => e.status === options.filter?.status);
    }

    const page = options.page || 1;
    const limit = options.limit || 10;
    const total = events.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const items = events.slice(startIndex, startIndex + limit);

    return { items, total, page, limit, totalPages };
  }

  override async findById(id: string): Promise<EventItem | null> {
    const evt = await super.findById(id);
    return evt ? this.applyAutoStatus(evt) : null;
  }

  async findBySlug(slug: string): Promise<EventItem | null> {
    const all = await this.getAllRaw();
    const evt = all.find((e) => e.slug === slug);
    return evt ? this.applyAutoStatus(evt) : null;
  }

  override async create(data: CreateEventDTO): Promise<EventItem> {
    const slug =
      data.slug ||
      (data.title
        ? data.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '')
        : `event-${Date.now()}`);
    const eventDate = data.date || new Date().toISOString().split('T')[0];
    const calculatedStatus = computeAutoStatus(eventDate, data.time, data.status);

    const newEvent = {
      ...data,
      slug,
      date: eventDate,
      time: data.time || '10:00 AM',
      registrationDeadline: data.registrationDeadline || eventDate,
      status: calculatedStatus,
      capacity: data.capacity || 100,
      registeredCount: data.registeredCount || 0,
      isFeatured: data.isFeatured ?? false,
      seoTitle: data.seoTitle || `${data.title} | E-Cell Events`,
      metaDescription: data.metaDescription || data.description || '',
    };

    return super.create(newEvent as any);
  }

  override async update(id: string, data: UpdateEventDTO): Promise<EventItem | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const newDate = data.date || existing.date;
    const newTime = data.time || existing.time;
    const calculatedStatus = computeAutoStatus(newDate, newTime, data.status || existing.status);

    const updateData = {
      ...data,
      status: calculatedStatus,
    };

    return super.update(id, updateData);
  }

  async getStats(): Promise<{ total: number; upcoming: number; live: number; completed: number; cancelled: number }> {
    const events = await this.getAllRaw();
    const processed = events.map((e) => this.applyAutoStatus(e));
    const total = processed.length;
    const upcoming = processed.filter((e) => e.status === 'UPCOMING').length;
    const live = processed.filter((e) => e.status === 'LIVE').length;
    const completed = processed.filter((e) => e.status === 'COMPLETED').length;
    const cancelled = processed.filter((e) => e.status === 'CANCELLED').length;
    return { total, upcoming, live, completed, cancelled };
  }
}
