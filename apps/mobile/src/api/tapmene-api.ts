import { getSupabase, runtimeConfig } from '../lib/supabase';

export type RequestCondition = 'new' | 'used' | 'any' | 'service';
export type RequestStatus = 'draft' | 'moderation' | 'active' | 'paused' | 'closed' | 'expired' | 'rejected';
export type OfferStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn' | 'expired';

export interface Category {
  id: string;
  parent_id: string | null;
  slug: string;
  name_az: string;
  icon: string | null;
  sort_order: number;
}

export interface City {
  id: string;
  name_az: string;
}

export interface District {
  id: string;
  city_id: string;
  name_az: string;
}

export interface BuyerRequest {
  id: string;
  buyer_id: string;
  category_id: string;
  title: string;
  description: string;
  min_price: number | null;
  max_price: number | null;
  condition: RequestCondition;
  city_id: string;
  district_id: string | null;
  delivery_required: boolean;
  status: RequestStatus;
  expires_at: string;
  created_at: string;
}

export interface SellerOffer {
  id: string;
  request_id: string;
  seller_id: string;
  price: number;
  explanation: string;
  condition: RequestCondition | null;
  delivery_available: boolean;
  delivery_fee: number | null;
  status: OfferStatus;
  expires_at: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  request_id: string;
  offer_id: string;
  buyer_id: string;
  seller_id: string;
  created_at: string;
}

export interface ConversationSummary extends Conversation {
  request_title: string;
  offer_price: number;
  partner_name: string;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  client_message_id: string;
  body: string;
  message_type: 'text' | 'image';
  attachment_path: string | null;
  created_at: string;
  delivered_at: string | null;
  read_at: string | null;
}

export interface CreateRequestInput {
  category_id: string;
  title: string;
  description: string;
  min_price: number | null;
  max_price: number | null;
  condition: RequestCondition;
  city_id: string;
  district_id: string | null;
  delivery_required: boolean;
  expires_in_days: number;
}

export interface CreateOfferInput {
  price: number;
  explanation: string;
  condition: RequestCondition | null;
  delivery_available: boolean;
  delivery_fee: number | null;
  expires_in_days: number;
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const baseUrl = runtimeConfig.apiUrl?.replace(/\/$/, '');
  if (!baseUrl) throw new Error('API ünvanı sazlanmayıb. İnternet bağlantısını yoxlayın.');
  const { data, error } = await getSupabase().auth.getSession();
  if (error || !data.session) throw new Error('Sessiya tapılmadı. Yenidən daxil olun.');
  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api/v1${path}`, {
      ...init,
      headers: {
        authorization: `Bearer ${data.session.access_token}`,
        ...(init.body ? { 'content-type': 'application/json' } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new Error('İnternet bağlantısını yoxlayıb yenidən cəhd edin.');
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { message?: unknown } | null;
    const message = Array.isArray(body?.message) ? body.message[0] : body?.message;
    if (typeof message === 'string') throw new Error(message);
    if (response.status === 401) throw new Error('Sessiyanın vaxtı bitib. Yenidən daxil olun.');
    throw new Error('Əməliyyatı tamamlamaq mümkün olmadı. Bir az sonra yenidən yoxlayın.');
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function loadCategories(parentId?: string) {
  return api<Category[]>(`/categories${parentId ? `?parentId=${encodeURIComponent(parentId)}` : ''}`);
}

export function loadCities() {
  return api<City[]>('/locations/cities');
}

export function loadDistricts(cityId: string) {
  return api<District[]>(`/locations/cities/${encodeURIComponent(cityId)}/districts`);
}

export function listRequests(scope: 'mine' | 'matching' | 'all', search?: string) {
  const query = new URLSearchParams({ scope });
  if (search?.trim()) query.set('q', search.trim());
  return api<BuyerRequest[]>(`/requests?${query.toString()}`);
}

export function getRequest(id: string) {
  return api<BuyerRequest>(`/requests/${encodeURIComponent(id)}`);
}

export function createRequest(input: CreateRequestInput) {
  return api<BuyerRequest>('/requests', { method: 'POST', body: JSON.stringify(input) });
}

export function updateRequest(id: string, input: Omit<CreateRequestInput, 'category_id' | 'city_id' | 'expires_in_days'>) {
  return api<BuyerRequest>(`/requests/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) });
}

export function changeRequestStatus(id: string, action: 'pause' | 'resume' | 'close') {
  return api<BuyerRequest>(`/requests/${encodeURIComponent(id)}/${action}`, { method: 'POST' });
}

export function listOffersForRequest(id: string) {
  return api<SellerOffer[]>(`/requests/${encodeURIComponent(id)}/offers`);
}

export function listMyOffers() {
  return api<SellerOffer[]>('/offers/mine');
}

export function createOffer(requestId: string, input: CreateOfferInput) {
  return api<SellerOffer>(`/requests/${encodeURIComponent(requestId)}/offers`, {
    method: 'POST', body: JSON.stringify(input),
  });
}

export function updateOffer(id: string, input: CreateOfferInput) {
  return api<SellerOffer>(`/offers/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) });
}

export function changeOfferStatus(id: string, action: 'withdraw' | 'reject') {
  return api<SellerOffer>(`/offers/${encodeURIComponent(id)}/${action}`, { method: 'POST' });
}

export function acceptOffer(id: string) {
  return api<Conversation>(`/offers/${encodeURIComponent(id)}/accept`, { method: 'POST' });
}

export function listConversations() {
  return api<ConversationSummary[]>('/conversations');
}

export function listMessages(conversationId: string, before?: string) {
  const query = new URLSearchParams({ limit: '50' });
  if (before) query.set('before', before);
  return api<ChatMessage[]>(`/conversations/${encodeURIComponent(conversationId)}/messages?${query.toString()}`);
}

export function sendMessage(conversationId: string, clientMessageId: string, body: string) {
  return api<ChatMessage>(`/conversations/${encodeURIComponent(conversationId)}/messages`, {
    method: 'POST', body: JSON.stringify({ clientMessageId, body }),
  });
}

export function recordImageMessage(conversationId: string, clientMessageId: string, attachmentPath: string, caption: string | null) {
  return api<ChatMessage>(`/conversations/${encodeURIComponent(conversationId)}/images`, {
    method: 'POST', body: JSON.stringify({ clientMessageId, attachmentPath, caption }),
  });
}

export function acknowledgeMessages(conversationId: string, messageId: string, kind: 'delivered' | 'read') {
  return api<ChatMessage[]>(`/conversations/${encodeURIComponent(conversationId)}/receipts`, {
    method: 'POST', body: JSON.stringify({ messageId, kind }),
  });
}
