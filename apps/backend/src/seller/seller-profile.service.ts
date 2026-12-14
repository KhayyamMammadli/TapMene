import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import type { SellerSetupDto } from './seller-setup.dto.js';

@Injectable()
export class SellerProfileService {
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
    const client = this.userClient(user);
    const [profile, categories, areas] = await Promise.all([
      client.from('seller_profiles')
        .select('seller_type, bio, verification_status')
        .eq('user_id', user.id)
        .maybeSingle(),
      client.from('seller_categories').select('category_id').eq('seller_id', user.id),
      client.from('seller_areas').select('city_id, district_id').eq('seller_id', user.id),
    ]);
    if (profile.error || categories.error || areas.error) {
      throw new ServiceUnavailableException('Seller profile could not be loaded');
    }
    return {
      profile: profile.data,
      categoryIds: categories.data.map((row) => row.category_id),
      areas: areas.data.map((row) => ({ cityId: row.city_id, districtId: row.district_id })),
    };
  }

  async save(user: AuthenticatedUser, setup: SellerSetupDto) {
    const { error } = await this.userClient(user).rpc('save_seller_setup', {
      p_seller_type: setup.seller_type,
      p_bio: setup.bio,
      p_category_ids: setup.category_ids,
      p_areas: setup.areas,
    });
    if (error) {
      if (['22023', '23503', '23505', '42501'].includes(error.code ?? '')) {
        throw new BadRequestException('Seller setup contains an invalid or inactive selection');
      }
      throw new ServiceUnavailableException('Seller profile could not be saved');
    }
    return this.get(user);
  }
}
