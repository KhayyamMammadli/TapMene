import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import type { UpdateProfileDto } from './update-profile.dto.js';

@Injectable()
export class ProfileService {
  private readonly url = process.env.SUPABASE_URL;
  private readonly key = process.env.SUPABASE_PUBLISHABLE_KEY;

  private userClient(user: AuthenticatedUser) {
    if (!this.url || !this.key) throw new ServiceUnavailableException('Supabase is not configured');
    return createClient(this.url, this.key, {
      global: { headers: { Authorization: `Bearer ${user.accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }

  async get(user: AuthenticatedUser) {
    const { data, error } = await this.userClient(user)
      .from('profiles')
      .select('id, full_name, avatar_path, bio, active_mode, profile_completed, created_at, updated_at')
      .eq('id', user.id)
      .maybeSingle();
    if (error) throw new ServiceUnavailableException('Profile could not be loaded');
    return data;
  }

  async update(user: AuthenticatedUser, patch: UpdateProfileDto) {
    const { data, error } = await this.userClient(user)
      .from('profiles')
      .update(patch)
      .eq('id', user.id)
      .select('id, full_name, avatar_path, bio, active_mode, profile_completed, created_at, updated_at')
      .single();
    if (error) throw new ServiceUnavailableException('Profile could not be updated');
    return data;
  }
}
