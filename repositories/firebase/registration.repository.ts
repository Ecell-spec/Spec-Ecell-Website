import { FirestoreBaseRepository } from './base.repository';
import { Registration, CreateRegistrationDTO, UpdateRegistrationDTO } from '@/types/registration.types';
import { IRegistrationRepository } from '../registration.repository';
import { FindAllOptions, PaginatedResult } from '../base.repository';

function generateConfirmationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'REG-2026-';
  for (let i = 0; i < 5; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export class FirestoreRegistrationRepository
  extends FirestoreBaseRepository<Registration, CreateRegistrationDTO, UpdateRegistrationDTO>
  implements IRegistrationRepository
{
  constructor() {
    super('registrations', 'reg');
  }

  override async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<Registration>> {
    let items = await this.getAllRaw();

    // Default sorting (newest first)
    items.sort((a, b) => new Date(b.createdAt || b.timestamp || 0).getTime() - new Date(a.createdAt || a.timestamp || 0).getTime());

    const search = options.search?.toLowerCase();
    if (search) {
      items = items.filter(
        (r) =>
          r.name.toLowerCase().includes(search) ||
          r.email.toLowerCase().includes(search) ||
          r.studentId.toLowerCase().includes(search) ||
          r.confirmationCode.toLowerCase().includes(search) ||
          r.department.toLowerCase().includes(search)
      );
    }

    if (options.filter?.eventId) {
      items = items.filter((r) => r.eventId === options.filter?.eventId);
    }

    if (options.filter?.status) {
      items = items.filter((r) => r.status === options.filter?.status);
    }

    const page = options.page || 1;
    const limit = options.limit || 10;
    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginatedItems = items.slice(startIndex, startIndex + limit);

    return { items: paginatedItems, total, page, limit, totalPages };
  }

  async findByConfirmationCode(code: string): Promise<Registration | null> {
    const all = await this.getAllRaw();
    const item = all.find((r) => r.confirmationCode.toUpperCase() === code.toUpperCase());
    return item || null;
  }

  override async create(data: CreateRegistrationDTO): Promise<Registration> {
    const newReg = {
      ...data,
      eventTitle: data.eventTitle || 'Campus Event',
      timestamp: new Date().toISOString(),
      status: 'CONFIRMED',
      confirmationCode: generateConfirmationCode(),
    };
    return super.create(newReg as any);
  }

  async getStats() {
    const items = await this.getAllRaw();
    const total = items.length;
    const confirmed = items.filter((r) => r.status === 'CONFIRMED').length;
    const pending = items.filter((r) => r.status === 'PENDING').length;
    const attended = items.filter((r) => r.status === 'ATTENDED').length;
    const cancelled = items.filter((r) => r.status === 'CANCELLED').length;
    return { total, confirmed, pending, attended, cancelled };
  }
}
