import { FirestoreBaseRepository } from './base.repository';
import { User, CreateUserDTO, UpdateUserDTO } from '@/types/user.types';
import { IUserRepository } from '../user.repository';

export class FirestoreUserRepository
  extends FirestoreBaseRepository<User, CreateUserDTO, UpdateUserDTO>
  implements IUserRepository
{
  constructor() {
    super('users', 'usr');
  }

  async findByEmail(email: string): Promise<User | null> {
    const all = await this.getAllRaw();
    return all.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  }
}
