import type { Request } from 'express';
import type { UserEntity } from './entities/user.entity';

type AuthCookieName = 'access_token' | 'refresh_token';

export type AuthRequest = Omit<Request, 'cookies' | 'user'> & {
  cookies?: Partial<Record<AuthCookieName, unknown>>;
  user?: UserEntity;
};

export function readAuthCookie(
  request: Pick<AuthRequest, 'cookies'> | null | undefined,
  name: AuthCookieName,
): string | undefined {
  const value = request?.cookies?.[name];
  return typeof value === 'string' ? value : undefined;
}
