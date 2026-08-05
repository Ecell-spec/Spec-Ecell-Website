import { FirestoreBaseRepository } from './base.repository';
import { ContactMessage, CreateContactDTO, UpdateContactDTO } from '@/types/contact.types';
import { IContactRepository } from '../contact.repository';
import { FindAllOptions, PaginatedResult } from '../base.repository';

export class FirestoreContactRepository
  extends FirestoreBaseRepository<ContactMessage, CreateContactDTO, UpdateContactDTO>
  implements IContactRepository
{
  constructor() {
    super('contacts', 'msg');
  }

  override async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<ContactMessage>> {
    let messages = await this.getAllRaw();

    // Default sorting (newest first)
    messages.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const search = options.search?.toLowerCase();
    if (search) {
      messages = messages.filter(
        (m) =>
          m.firstName.toLowerCase().includes(search) ||
          m.lastName.toLowerCase().includes(search) ||
          m.email.toLowerCase().includes(search) ||
          m.message.toLowerCase().includes(search)
      );
    }

    if (options.filter?.status) {
      messages = messages.filter((m) => m.status === options.filter?.status);
    }

    const page = options.page || 1;
    const limit = options.limit || 10;
    const total = messages.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const items = messages.slice(startIndex, startIndex + limit);

    return { items, total, page, limit, totalPages };
  }

  override async create(data: CreateContactDTO): Promise<ContactMessage> {
    const newMsg = {
      ...data,
      status: 'UNREAD',
    };
    return super.create(newMsg as any);
  }

  async getStats() {
    const messages = await this.getAllRaw();
    const total = messages.length;
    const unread = messages.filter((m) => m.status === 'UNREAD').length;
    const read = messages.filter((m) => m.status === 'READ').length;
    const resolved = messages.filter((m) => m.status === 'RESOLVED').length;
    return { total, unread, read, resolved };
  }
}
