import { IUserRepository } from '@/repositories/user.repository';
import { LoginCredentials, AuthSession } from '@/types/auth.types';
import { UserWithoutPassword } from '@/types/user.types';
import { comparePassword } from '@/lib/password';
import { signJwt, verifyJwt } from '@/lib/jwt';
import { UnauthorizedError } from '@/lib/error-handler';
import { JWT_EXPIRY_SECONDS } from '@/lib/constants';

export class AuthService {
  constructor(private userRepo: IUserRepository) {}

  /**
   * Validates admin login credentials and returns JWT session
   */
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    const user = await this.userRepo.findByEmail(credentials.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isValidPassword = await comparePassword(credentials.password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = await signJwt({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const expiresAt = new Date(Date.now() + JWT_EXPIRY_SECONDS * 1000).toISOString();

    const { passwordHash, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token,
      expiresAt,
    };
  }

  /**
   * Validates raw token and retrieves logged-in user profile
   */
  async validateSession(token: string): Promise<UserWithoutPassword> {
    const payload = await verifyJwt(token);
    if (!payload || !payload.sub) {
      throw new UnauthorizedError('Invalid or expired token');
    }

    const user = await this.userRepo.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedError('User no longer exists');
    }

    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}
