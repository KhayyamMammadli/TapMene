import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AuthenticatedRequest } from './authenticated-user.js';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  private readonly supabaseUrl = process.env.SUPABASE_URL;
  private readonly publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  private readonly client?: SupabaseClient;

  constructor() {
    if (this.supabaseUrl && this.publishableKey) {
      this.client = createClient(this.supabaseUrl, this.publishableKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
    }
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization;
    const match = typeof header === 'string' ? /^Bearer ([^\s]+)$/.exec(header) : null;
    if (!match) throw new UnauthorizedException('A valid bearer token is required');
    if (!this.client) throw new ServiceUnavailableException('Authentication is not configured');

    const accessToken = match[1];
    const { data, error } = await this.client.auth.getUser(accessToken);
    if (error || !data.user?.id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(data.user.id)) {
      throw new UnauthorizedException('The access token is invalid or expired');
    }

    request.user = { id: data.user.id, accessToken };
    return true;
  }
}
