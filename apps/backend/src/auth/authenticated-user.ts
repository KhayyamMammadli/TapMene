import type { Request } from 'express';

export interface AuthenticatedUser {
  id: string;
  accessToken: string;
}

export type AuthenticatedRequest = Request & { user: AuthenticatedUser };
