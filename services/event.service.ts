import { IEventRepository } from '@/repositories/event.repository';
import { CreateEventDTO, UpdateEventDTO, EventItem } from '@/types/event.types';
import { FindAllOptions, PaginatedResult } from '@/repositories/base.repository';
import { NotFoundError, ValidationError } from '@/lib/error-handler';

export class EventService {
  constructor(private eventRepo: IEventRepository) {}

  async getAllEvents(options?: FindAllOptions): Promise<PaginatedResult<EventItem>> {
    return this.eventRepo.findAll(options);
  }

  async getEventById(id: string): Promise<EventItem> {
    const event = await this.eventRepo.findById(id);
    if (!event) {
      throw new NotFoundError(`Event with ID '${id}' not found`);
    }
    return event;
  }

  async createEvent(data: CreateEventDTO): Promise<EventItem> {
    if (data.slug) {
      const existing = await this.eventRepo.findBySlug(data.slug);
      if (existing) {
        throw new ValidationError(`Event with slug '${data.slug}' already exists`);
      }
    }
    return this.eventRepo.create(data);
  }

  async updateEvent(id: string, data: UpdateEventDTO): Promise<EventItem> {
    await this.getEventById(id); // Throws 404 if not found
    const updated = await this.eventRepo.update(id, data);
    if (!updated) {
      throw new NotFoundError(`Failed to update event '${id}'`);
    }
    return updated;
  }

  async deleteEvent(id: string): Promise<boolean> {
    await this.getEventById(id); // Throws 404 if not found
    return this.eventRepo.delete(id);
  }

  async getEventStats() {
    return this.eventRepo.getStats();
  }
}
