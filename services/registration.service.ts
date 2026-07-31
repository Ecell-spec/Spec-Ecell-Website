import { IRegistrationRepository } from '@/repositories/registration.repository';
import { IEventRepository } from '@/repositories/event.repository';
import { CreateRegistrationDTO, UpdateRegistrationDTO, Registration } from '@/types/registration.types';
import { FindAllOptions, PaginatedResult } from '@/repositories/base.repository';
import { NotFoundError } from '@/lib/error-handler';

export class RegistrationService {
  constructor(
    private registrationRepo: IRegistrationRepository,
    private eventRepo: IEventRepository
  ) {}

  async getAllRegistrations(options?: FindAllOptions): Promise<PaginatedResult<Registration>> {
    return this.registrationRepo.findAll(options);
  }

  async getRegistrationById(id: string): Promise<Registration> {
    const reg = await this.registrationRepo.findById(id);
    if (!reg) {
      throw new NotFoundError(`Registration '${id}' not found`);
    }
    return reg;
  }

  async registerStudent(data: CreateRegistrationDTO): Promise<Registration> {
    // Lookup event title if not passed
    let eventTitle = data.eventTitle;
    if (!eventTitle && data.eventId) {
      const event = await this.eventRepo.findById(data.eventId);
      if (event) {
        eventTitle = event.title;
      }
    }

    return this.registrationRepo.create({
      ...data,
      eventTitle: eventTitle || 'Campus Event',
    });
  }

  async updateRegistration(id: string, data: UpdateRegistrationDTO): Promise<Registration> {
    await this.getRegistrationById(id);
    const updated = await this.registrationRepo.update(id, data);
    if (!updated) {
      throw new NotFoundError(`Failed to update registration '${id}'`);
    }
    return updated;
  }

  async deleteRegistration(id: string): Promise<boolean> {
    await this.getRegistrationById(id);
    return this.registrationRepo.delete(id);
  }

  async getRegistrationStats() {
    return this.registrationRepo.getStats();
  }
}
