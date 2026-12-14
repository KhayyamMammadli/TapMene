import { BadRequestException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';

@Injectable()
export class ChatService {
  private readonly url = process.env.SUPABASE_URL;
  private readonly key = process.env.SUPABASE_PUBLISHABLE_KEY;

  private userClient(user: AuthenticatedUser): SupabaseClient {
    if (!this.url || !this.key) throw new ServiceUnavailableException('Supabase is not configured');
    return createClient(this.url, this.key, {
      global: { headers: { Authorization: `Bearer ${user.accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }

  async conversations(user: AuthenticatedUser) {
    const { data, error } = await this.userClient(user).rpc('list_my_conversation_summaries');
    if (error) this.raise(error);
    return data;
  }

  async messages(user: AuthenticatedUser, conversationId: string, limit: number, before?: string) {
    let query = this.userClient(user).from('conversation_messages').select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false }).order('id', { ascending: false }).limit(limit);
    if (before) query = query.lt('created_at', before);
    const { data, error } = await query;
    if (error) this.raise(error);
    return data;
  }

  async send(user: AuthenticatedUser, conversationId: string, input: { clientMessageId: string; body: string }) {
    const { data, error } = await this.userClient(user).rpc('send_conversation_message', {
      p_conversation_id: conversationId,
      p_client_message_id: input.clientMessageId,
      p_body: input.body,
    });
    if (error) this.raise(error);
    return data;
  }

  async sendImage(user: AuthenticatedUser, conversationId: string, input: { clientMessageId: string; attachmentPath: string; caption: string | null }) {
    const { data, error } = await this.userClient(user).rpc('send_conversation_image', {
      p_conversation_id: conversationId,
      p_client_message_id: input.clientMessageId,
      p_attachment_path: input.attachmentPath,
      p_caption: input.caption,
    });
    if (error) this.raise(error);
    return data;
  }

  async acknowledge(user: AuthenticatedUser, conversationId: string, input: { messageId: string; kind: 'delivered' | 'read' }) {
    const { data, error } = await this.userClient(user).rpc('acknowledge_conversation_messages', {
      p_conversation_id: conversationId,
      p_through_message_id: input.messageId,
      p_receipt: input.kind,
    });
    if (error) this.raise(error);
    return data;
  }

  private raise(error: { code?: string; message?: string }): never {
    if (error.code === 'P0002') throw new NotFoundException('Söhbət və ya mesaj tapılmadı.');
    if (error.code === '42501') throw new NotFoundException('Söhbət və ya mesaj tapılmadı.');
    if (error.code === '23505') throw new BadRequestException('Mesaj identifikatoru artıq istifadə olunub.');
    if (error.code === '22023' || error.code === '23514' || error.code === '22P02') {
      throw new BadRequestException('Məlumatlar yoxlanıla bilmədi.');
    }
    throw new ServiceUnavailableException('Mesajlaşma xidmətinə qoşulmaq mümkün olmadı.');
  }
}
