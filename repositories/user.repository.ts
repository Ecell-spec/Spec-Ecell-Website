import bcrypt from 'bcryptjs';
import { User, CreateUserDTO, UpdateUserDTO } from '@/types/user.types';
import { IBaseRepository, FindAllOptions, PaginatedResult } from './base.repository';
import { DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD } from '@/lib/constants';

export interface IUserRepository extends IBaseRepository<User, CreateUserDTO, UpdateUserDTO> {
  findByEmail(email: string): Promise<User | null>;
}

// Seed admin password hash synchronously
const DEFAULT_PASSWORD_HASH = bcrypt.hashSync(DEFAULT_ADMIN_PASSWORD, 10);

const MOCK_USERS: User[] = [
  {
    id: 'usr_admin_001',
    email: DEFAULT_ADMIN_EMAIL,
    name: 'E-Cell Executive Admin',
    role: 'SUPER_ADMIN',
    passwordHash: DEFAULT_PASSWORD_HASH,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
    createdAt: new Date('2025-01-01').toISOString(),
    updatedAt: new Date('2025-01-01').toISOString(),
  },
];


export class MockUserRepository implements IUserRepository {
  private users: User[] = [...MOCK_USERS];

  async findAll(options: FindAllOptions = {}): Promise<PaginatedResult<User>> {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const search = options.search?.toLowerCase();

    let filtered = [...this.users];
    if (search) {
      filtered = filtered.filter(
        (u) => u.name.toLowerCase().includes(search) || u.email.toLowerCase().includes(search)
      );
    }

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const items = filtered.slice(startIndex, startIndex + limit);

    return { items, total, page, limit, totalPages };
  }

  async findById(id: string): Promise<User | null> {
    const user = this.users.find((u) => u.id === id);
    return user ? { ...user } : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    return user ? { ...user } : null;
  }

  async create(data: CreateUserDTO): Promise<User> {
    const newUser: User = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      email: data.email,
      name: data.name,
      role: data.role || 'ADMIN',
      passwordHash: bcrypt.hashSync(data.password, 10),
      avatarUrl: data.avatarUrl,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.users.push(newUser);
    return { ...newUser };
  }

  async update(id: string, data: UpdateUserDTO): Promise<User | null> {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) return null;

    const existing = this.users[index];
    const updated: User = {
      ...existing,
      name: data.name ?? existing.name,
      email: data.email ?? existing.email,
      role: data.role ?? existing.role,
      avatarUrl: data.avatarUrl ?? existing.avatarUrl,
      ...(data.password ? { passwordHash: bcrypt.hashSync(data.password, 10) } : {}),
      updatedAt: new Date().toISOString(),
    };

    this.users[index] = updated;
    return { ...updated };
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = this.users.length;
    this.users = this.users.filter((u) => u.id !== id);
    return this.users.length < initialLength;
  }
}
