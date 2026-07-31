export type UserRole = 'ADMIN' | 'SUPER_ADMIN' | 'EDITOR';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  passwordHash: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type UserWithoutPassword = Omit<User, 'passwordHash'>;

export interface CreateUserDTO {
  email: string;
  name: string;
  password: string;
  role?: UserRole;
  avatarUrl?: string;
}

export interface UpdateUserDTO {
  name?: string;
  email?: string;
  role?: UserRole;
  avatarUrl?: string;
  password?: string;
}
