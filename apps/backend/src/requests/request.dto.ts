const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CONDITIONS = new Set(['new', 'used', 'any', 'service']);
const OFFER_EXPIRIES = Array.from({ length: 14 }, (_, index) => index + 1);

export type RequestCondition = 'new' | 'used' | 'any' | 'service';

export interface CreateRequestDto {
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

export type UpdateRequestDto = Omit<CreateRequestDto, 'category_id' | 'city_id' | 'expires_in_days'>;

export interface CreateOfferDto {
  price: number;
  explanation: string;
  condition: RequestCondition | null;
  delivery_available: boolean;
  delivery_fee: number | null;
  expires_in_days: number;
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Sorğu məlumatları yanlışdır.');
  return value as Record<string, unknown>;
}

function exactKeys(value: Record<string, unknown>, required: string[]) {
  if (Object.keys(value).some((key) => !required.includes(key)) || required.some((key) => !(key in value))) {
    throw new Error('Bütün sahələri doldurun.');
  }
}

function uuid(value: unknown, label: string, optional = false): string | null {
  if (optional && value === null) return null;
  if (typeof value !== 'string' || !UUID.test(value)) throw new Error(`${label} seçimi yanlışdır.`);
  return value;
}

function text(value: unknown, label: string, min: number, max: number): string {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    throw new Error(`${label} ${min}–${max} simvol aralığında olmalıdır.`);
  }
  return value.trim();
}

function money(value: unknown, label: string, optional: boolean): number | null {
  if (optional && value === null) return null;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1_000_000_000) {
    throw new Error(`${label} 0–1 000 000 000 AZN aralığında olmalıdır.`);
  }
  return Math.round(value * 100) / 100;
}

function condition(value: unknown, optional = false): RequestCondition | null {
  if (optional && value === null) return null;
  if (typeof value !== 'string' || !CONDITIONS.has(value)) throw new Error('Məhsul vəziyyətini seçin.');
  return value as RequestCondition;
}

function bool(value: unknown, label: string): boolean {
  if (typeof value !== 'boolean') throw new Error(`${label} seçimi yanlışdır.`);
  return value;
}

function expiry(value: unknown, allowed: number[]): number {
  if (typeof value !== 'number' || !allowed.includes(value)) throw new Error('Bitmə müddəti yanlışdır.');
  return value;
}

export function validateCreateRequest(value: unknown): CreateRequestDto {
  const input = object(value);
  const keys = ['category_id', 'title', 'description', 'min_price', 'max_price', 'condition', 'city_id', 'district_id', 'delivery_required', 'expires_in_days'];
  exactKeys(input, keys);
  const minPrice = money(input.min_price, 'Minimum qiymət', true);
  const maxPrice = money(input.max_price, 'Maksimum qiymət', true);
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) throw new Error('Minimum qiymət maksimumdan çox ola bilməz.');
  return {
    category_id: uuid(input.category_id, 'Kateqoriya')!,
    title: text(input.title, 'Başlıq', 5, 100),
    description: text(input.description, 'Təsvir', 20, 2000),
    min_price: minPrice,
    max_price: maxPrice,
    condition: condition(input.condition)!,
    city_id: uuid(input.city_id, 'Şəhər')!,
    district_id: uuid(input.district_id, 'Rayon', true),
    delivery_required: bool(input.delivery_required, 'Çatdırılma'),
    expires_in_days: expiry(input.expires_in_days, [1, 3, 7, 14, 30]),
  };
}

export function validateUpdateRequest(value: unknown): UpdateRequestDto {
  const input = object(value);
  const keys = ['title', 'description', 'min_price', 'max_price', 'condition', 'district_id', 'delivery_required'];
  exactKeys(input, keys);
  const minPrice = money(input.min_price, 'Minimum qiymət', true);
  const maxPrice = money(input.max_price, 'Maksimum qiymət', true);
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) throw new Error('Minimum qiymət maksimumdan çox ola bilməz.');
  return {
    title: text(input.title, 'Başlıq', 5, 100),
    description: text(input.description, 'Təsvir', 20, 2000),
    min_price: minPrice,
    max_price: maxPrice,
    condition: condition(input.condition)!,
    district_id: uuid(input.district_id, 'Rayon', true),
    delivery_required: bool(input.delivery_required, 'Çatdırılma'),
  };
}

export function validateCreateOffer(value: unknown): CreateOfferDto {
  const input = object(value);
  const keys = ['price', 'explanation', 'condition', 'delivery_available', 'delivery_fee', 'expires_in_days'];
  exactKeys(input, keys);
  const price = money(input.price, 'Qiymət', false)!;
  if (price <= 0) throw new Error('Təklif qiyməti sıfırdan çox olmalıdır.');
  const deliveryFee = money(input.delivery_fee, 'Çatdırılma qiyməti', true);
  if (!input.delivery_available && deliveryFee !== null) throw new Error('Çatdırılma söndürülübsə, qiymət daxil edilə bilməz.');
  return {
    price,
    explanation: text(input.explanation, 'İzah', 10, 1500),
    condition: condition(input.condition, true),
    delivery_available: bool(input.delivery_available, 'Çatdırılma'),
    delivery_fee: deliveryFee,
    expires_in_days: expiry(input.expires_in_days, OFFER_EXPIRIES),
  };
}
