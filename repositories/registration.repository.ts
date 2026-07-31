import { Registration, CreateRegistrationDTO, UpdateRegistrationDTO } from '@/types/registration.types';
import { IBaseRepository, FindAllOptions, PaginatedResult } from './base.repository';

export interface IRegistrationRepository extends IBaseRepository<Registration, CreateRegistrationDTO, UpdateRegistrationDTO> {
  findByConfirmationCode(code: string): Promise<Registration | null>;
  getStats(): Promise<{ total: number; confirmed: number; pending: number; attended: number; cancelled: number }>;
}

function generateConfirmationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'REG-2026-';
  for (let i = 0; i < 5; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

const MOCK_REGISTRATIONS: Registration[] = [];


export class MockRegistrationRepository implements IRegistrationRepository {
  private registrations: Registration[] = [...MOCK_REGISTRATIONS];

  async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<Registration>> {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const search = options.search?.toLowerCase();

    let filtered = [...this.registrations];

    if (search) {
      filtered = filtered.filter(
        (r) =>
          r.name.toLowerCase().includes(search) ||
          r.email.toLowerCase().includes(search) ||
          r.studentId.toLowerCase().includes(search) ||
          r.confirmationCode.toLowerCase().includes(search) ||
          r.department.toLowerCase().includes(search)
      );
    }

    if (options.filter?.eventId) {
      filtered = filtered.filter((r) => r.eventId === options.filter?.eventId);
    }

    if (options.filter?.status) {
      filtered = filtered.filter((r) => r.status === options.filter?.status);
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const items = filtered.slice(startIndex, startIndex + limit);

    return { items, total, page, limit, totalPages };
  }

  async findById(id: string): Promise<Registration | null> {
    const item = this.registrations.find((r) => r.id === id);
    return item ? { ...item } : null;
  }

  async findByConfirmationCode(code: string): Promise<Registration | null> {
    const item = this.registrations.find((r) => r.confirmationCode.toUpperCase() === code.toUpperCase());
    return item ? { ...item } : null;
  }

  async create(data: CreateRegistrationDTO): Promise<Registration> {
    const newReg: Registration = {
      id: `reg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      eventId: data.eventId,
      eventTitle: data.eventTitle || 'Campus Event',
      name: data.name,
      email: data.email,
      studentId: data.studentId,
      phone: data.phone,
      department: data.department,
      year: data.year,
      timestamp: new Date().toISOString(),
      status: 'CONFIRMED',
      confirmationCode: generateConfirmationCode(),
    };

    this.registrations.unshift(newReg);
    return { ...newReg };
  }

  async update(id: string, data: UpdateRegistrationDTO): Promise<Registration | null> {
    const index = this.registrations.findIndex((r) => r.id === id);
    if (index === -1) return null;

    const existing = this.registrations[index];
    const updated: Registration = {
      ...existing,
      ...data,
    };

    this.registrations[index] = updated;
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = this.registrations.length;
    this.registrations = this.registrations.filter((r) => r.id !== id);
    return this.registrations.length < initialLength;
  }

  async getStats() {
    const total = this.registrations.length;
    const confirmed = this.registrations.filter((r) => r.status === 'CONFIRMED').length;
    const pending = this.registrations.filter((r) => r.status === 'PENDING').length;
    const attended = this.registrations.filter((r) => r.status === 'ATTENDED').length;
    const cancelled = this.registrations.filter((r) => r.status === 'CANCELLED').length;
    return { total, confirmed, pending, attended, cancelled };
  }
}
