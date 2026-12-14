import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';

@Injectable()
export class CatalogService {
  private readonly url = process.env.SUPABASE_URL;
  private readonly key = process.env.SUPABASE_PUBLISHABLE_KEY;

  private userClient(user: AuthenticatedUser) {
    if (!this.url || !this.key) throw new ServiceUnavailableException('Supabase is not configured');
    return createClient(this.url, this.key, {
      global: { headers: { Authorization: `Bearer ${user.accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }

  async categories(user: AuthenticatedUser, parentId?: string) {
    let query = this.userClient(user)
      .from('categories')
      .select('id, parent_id, slug, name_az, name_en, name_ru, icon, sort_order')
      .eq('active', true)
      .order('sort_order', { ascending: true })
      .order('name_az', { ascending: true })
      .limit(200);
    query = parentId ? query.eq('parent_id', parentId) : query.is('parent_id', null);
    const { data, error } = await query;
    if (error) throw new ServiceUnavailableException('Categories could not be loaded');
    return data;
  }

  async cities(user: AuthenticatedUser) {
    const { data, error } = await this.userClient(user)
      .from('cities')
      .select('id, name_az, name_en, name_ru')
      .eq('active', true)
      .order('name_az', { ascending: true })
      .limit(500);
    if (error) throw new ServiceUnavailableException('Cities could not be loaded');
    return data;
  }

  async districts(user: AuthenticatedUser, cityId: string) {
    const { data, error } = await this.userClient(user)
      .from('districts')
      .select('id, city_id, name_az, name_en, name_ru')
      .eq('city_id', cityId)
      .eq('active', true)
      .order('name_az', { ascending: true })
      .limit(500);
    if (error) throw new ServiceUnavailableException('Districts could not be loaded');
    return data;
  }
}
