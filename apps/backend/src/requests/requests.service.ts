import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import type { CreateOfferDto, CreateRequestDto, UpdateRequestDto } from './request.dto.js';

type RequestScope = 'mine' | 'matching' | 'all';

@Injectable()
export class RequestsService {
  private readonly url = process.env.SUPABASE_URL;
  private readonly key = process.env.SUPABASE_PUBLISHABLE_KEY;

  private userClient(user: AuthenticatedUser): SupabaseClient {
    if (!this.url || !this.key) throw new ServiceUnavailableException('Supabase is not configured');
    return createClient(this.url, this.key, {
      global: { headers: { Authorization: `Bearer ${user.accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }

  async list(user: AuthenticatedUser, scope: RequestScope, limit: number, before?: string, search?: string) {
    const client = this.userClient(user);
    if (scope === 'mine') {
      let query = client.from('buyer_requests').select('*').eq('buyer_id', user.id).order('created_at', { ascending: false }).limit(limit);
      if (before) query = query.lt('created_at', before);
      if (search) query = query.ilike('title', `%${search.replace(/[%_,]/g, '')}%`);
      const { data, error } = await query;
      if (error) this.raise(error);
      return data;
    }

    if (scope === 'matching') {
      const [{ data: categories, error: categoriesError }, { data: areas, error: areasError }] = await Promise.all([
        client.from('seller_categories').select('category_id').eq('seller_id', user.id),
        client.from('seller_areas').select('city_id, district_id').eq('seller_id', user.id),
      ]);
      if (categoriesError) this.raise(categoriesError);
      if (areasError) this.raise(areasError);
      const categoryIds = (categories ?? []).map((row) => row.category_id);
      const cityIds = [...new Set((areas ?? []).map((row) => row.city_id))];
      if (!categoryIds.length || !cityIds.length) return [];

      let query = client.from('buyer_requests').select('*').eq('status', 'active')
        .gt('expires_at', new Date().toISOString())
        .neq('buyer_id', user.id)
        .in('category_id', categoryIds).in('city_id', cityIds)
        .order('created_at', { ascending: false }).limit(Math.min(200, limit * 4));
      if (before) query = query.lt('created_at', before);
      if (search) query = query.ilike('title', `%${search.replace(/[%_,]/g, '')}%`);
      const { data, error } = await query;
      if (error) this.raise(error);
      const matching = (data ?? []).filter((request) => (areas ?? []).some((area) =>
        area.city_id === request.city_id
        && (area.district_id === null || (request.district_id !== null && area.district_id === request.district_id)),
      ));
      return matching.slice(0, limit);
    }

    let query = client.from('buyer_requests').select('*').eq('status', 'active')
      .gt('expires_at', new Date().toISOString()).neq('buyer_id', user.id)
      .order('created_at', { ascending: false }).limit(limit);
    if (before) query = query.lt('created_at', before);
    if (search) query = query.ilike('title', `%${search.replace(/[%_,]/g, '')}%`);
    const { data, error } = await query;
    if (error) this.raise(error);
    return data;
  }

  async get(user: AuthenticatedUser, id: string) {
    const { data, error } = await this.userClient(user).from('buyer_requests').select('*').eq('id', id).maybeSingle();
    if (error) this.raise(error);
    if (!data) throw new NotFoundException('Sorğu tapılmadı.');
    return data;
  }

  async create(user: AuthenticatedUser, input: CreateRequestDto) {
    const { data, error } = await this.userClient(user).rpc('create_buyer_request', {
      p_category_id: input.category_id,
      p_title: input.title,
      p_description: input.description,
      p_min_price: input.min_price,
      p_max_price: input.max_price,
      p_condition: input.condition,
      p_city_id: input.city_id,
      p_district_id: input.district_id,
      p_delivery_required: input.delivery_required,
      p_expires_in_days: input.expires_in_days,
    });
    if (error) this.raise(error);
    return data;
  }

  async update(user: AuthenticatedUser, id: string, input: UpdateRequestDto) {
    const { data, error } = await this.userClient(user).rpc('update_buyer_request', {
      p_request_id: id,
      p_title: input.title,
      p_description: input.description,
      p_min_price: input.min_price,
      p_max_price: input.max_price,
      p_condition: input.condition,
      p_district_id: input.district_id,
      p_delivery_required: input.delivery_required,
    });
    if (error) this.raise(error);
    return data;
  }

  async transitionRequest(user: AuthenticatedUser, id: string, action: 'pause' | 'resume' | 'close') {
    const { data, error } = await this.userClient(user).rpc('transition_buyer_request', { p_request_id: id, p_action: action });
    if (error) this.raise(error);
    return data;
  }

  async listOffers(user: AuthenticatedUser, requestId: string) {
    const { data, error } = await this.userClient(user).from('seller_offers').select('*')
      .eq('request_id', requestId).order('created_at', { ascending: false }).limit(100);
    if (error) this.raise(error);
    return data;
  }

  async myOffers(user: AuthenticatedUser) {
    const { data, error } = await this.userClient(user).from('seller_offers').select('*')
      .eq('seller_id', user.id).order('created_at', { ascending: false }).limit(100);
    if (error) this.raise(error);
    return data;
  }

  async createOffer(user: AuthenticatedUser, requestId: string, input: CreateOfferDto) {
    const { data, error } = await this.userClient(user).rpc('create_seller_offer', {
      p_request_id: requestId,
      p_price: input.price,
      p_explanation: input.explanation,
      p_condition: input.condition,
      p_delivery_available: input.delivery_available,
      p_delivery_fee: input.delivery_fee,
      p_expires_in_days: input.expires_in_days,
    });
    if (error) this.raise(error);
    return data;
  }

  async updateOffer(user: AuthenticatedUser, id: string, input: CreateOfferDto) {
    const { data, error } = await this.userClient(user).rpc('update_seller_offer', {
      p_offer_id: id,
      p_price: input.price,
      p_explanation: input.explanation,
      p_condition: input.condition,
      p_delivery_available: input.delivery_available,
      p_delivery_fee: input.delivery_fee,
      p_expires_in_days: input.expires_in_days,
    });
    if (error) this.raise(error);
    return data;
  }

  async transitionOffer(user: AuthenticatedUser, id: string, action: 'withdraw' | 'reject') {
    const { data, error } = await this.userClient(user).rpc('transition_seller_offer', { p_offer_id: id, p_action: action });
    if (error) this.raise(error);
    return data;
  }

  async acceptOffer(user: AuthenticatedUser, id: string) {
    const { data, error } = await this.userClient(user).rpc('accept_seller_offer', { p_offer_id: id });
    if (error) this.raise(error);
    return data;
  }

  private raise(error: { code?: string; message?: string }): never {
    if (error.code === 'P0002') throw new NotFoundException('Məlumat tapılmadı.');
    if (error.code === '42501') throw new ForbiddenException('Bu əməliyyat üçün icazə yoxdur.');
    if (error.code === '23505') throw new ConflictException('Bu əməliyyat artıq edilib və ya uyğun deyil.');
    if (error.code === '22023' || error.code === '23514' || error.code === '22P02') {
      throw new BadRequestException('Məlumatlar yoxlanıla bilmədi. Daxil etdiklərinizi yoxlayın.');
    }
    throw new ServiceUnavailableException('Məlumatı saxlamaq mümkün olmadı. Bir az sonra yenidən yoxlayın.');
  }
}
