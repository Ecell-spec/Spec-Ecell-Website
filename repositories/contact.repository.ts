import { ContactMessage, CreateContactDTO, UpdateContactDTO } from '@/types/contact.types';
import { IBaseRepository, FindAllOptions, PaginatedResult } from './base.repository';

export interface IContactRepository extends IBaseRepository<ContactMessage, CreateContactDTO, UpdateContactDTO> {
  getStats(): Promise<{ total: number; unread: number; read: number; resolved: number }>;
}

const MOCK_MESSAGES: ContactMessage[] = [];


export class MockContactRepository implements IContactRepository {
  private messages: ContactMessage[] = [...MOCK_MESSAGES];

  async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<ContactMessage>> {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const search = options.search?.toLowerCase();

    let filtered = [...this.messages];

    if (search) {
      filtered = filtered.filter(
        (m) =>
          m.firstName.toLowerCase().includes(search) ||
          m.lastName.toLowerCase().includes(search) ||
          m.email.toLowerCase().includes(search) ||
          m.message.toLowerCase().includes(search)
      );
    }

    if (options.filter?.status) {
      filtered = filtered.filter((m) => m.status === options.filter?.status);
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const items = filtered.slice(startIndex, startIndex + limit);

    return { items, total, page, limit, totalPages };
  }

  async findById(id: string): Promise<ContactMessage | null> {
    const msg = this.messages.find((m) => m.id === id);
    return msg ? { ...msg } : null;
  }

  async create(data: CreateContactDTO): Promise<ContactMessage> {
    const newMsg: ContactMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      message: data.message,
      status: 'UNREAD',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.messages.unshift(newMsg);
    return { ...newMsg };
  }

  async update(id: string, data: UpdateContactDTO): Promise<ContactMessage | null> {
    const index = this.messages.findIndex((m) => m.id === id);
    if (index === -1) return null;

    const existing = this.messages[index];
    const updated: ContactMessage = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    this.messages[index] = updated;
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = this.messages.length;
    this.messages = this.messages.filter((m) => m.id !== id);
    return this.messages.length < initialLength;
  }

  async getStats() {
    const total = this.messages.length;
    const unread = this.messages.filter((m) => m.status === 'UNREAD').length;
    const read = this.messages.filter((m) => m.status === 'READ').length;
    const resolved = this.messages.filter((m) => m.status === 'RESOLVED').length;
    return { total, unread, read, resolved };
  }
}
