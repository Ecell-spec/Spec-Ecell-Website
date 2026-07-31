import { IContactRepository } from '@/repositories/contact.repository';
import { CreateContactDTO, UpdateContactDTO, ContactMessage } from '@/types/contact.types';
import { FindAllOptions, PaginatedResult } from '@/repositories/base.repository';
import { NotFoundError } from '@/lib/error-handler';

export class ContactService {
  constructor(private contactRepo: IContactRepository) {}

  async getAllMessages(options?: FindAllOptions): Promise<PaginatedResult<ContactMessage>> {
    return this.contactRepo.findAll(options);
  }

  async getMessageById(id: string): Promise<ContactMessage> {
    const msg = await this.contactRepo.findById(id);
    if (!msg) {
      throw new NotFoundError(`Contact message '${id}' not found`);
    }
    return msg;
  }

  async submitMessage(data: CreateContactDTO): Promise<ContactMessage> {
    return this.contactRepo.create(data);
  }

  async updateMessageStatus(id: string, data: UpdateContactDTO): Promise<ContactMessage> {
    await this.getMessageById(id);
    const updated = await this.contactRepo.update(id, data);
    if (!updated) {
      throw new NotFoundError(`Failed to update message '${id}'`);
    }
    return updated;
  }

  async deleteMessage(id: string): Promise<boolean> {
    await this.getMessageById(id);
    return this.contactRepo.delete(id);
  }

  async getMessageStats() {
    return this.contactRepo.getStats();
  }
}
