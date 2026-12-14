import { BadRequestException } from '@nestjs/common';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_CATEGORIES = 100;
const MAX_AREAS = 200;

export interface SellerSetupDto {
  seller_type: 'individual' | 'business';
  bio: string | null;
  category_ids: string[];
  areas: Array<{ city_id: string; district_id: string | null }>;
}

export function validateSellerSetup(input: unknown): SellerSetupDto {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new BadRequestException('A seller setup object is required');
  }

  const value = input as Record<string, unknown>;
  if (value.sellerType !== 'individual' && value.sellerType !== 'business') {
    throw new BadRequestException('sellerType must be individual or business');
  }
  if (value.bio !== undefined && value.bio !== null && (typeof value.bio !== 'string' || value.bio.length > 1000)) {
    throw new BadRequestException('bio must be at most 1000 characters');
  }
  if (!Array.isArray(value.categoryIds) || value.categoryIds.length > MAX_CATEGORIES) {
    throw new BadRequestException(`categoryIds must contain at most ${MAX_CATEGORIES} UUIDs`);
  }
  const categoryIds = value.categoryIds.map((id) => {
    if (typeof id !== 'string' || !UUID_PATTERN.test(id)) throw new BadRequestException('Every categoryId must be a UUID');
    return id;
  });
  if (new Set(categoryIds).size !== categoryIds.length) {
    throw new BadRequestException('categoryIds must not contain duplicates');
  }
  if (!Array.isArray(value.areas) || value.areas.length > MAX_AREAS) {
    throw new BadRequestException(`areas must contain at most ${MAX_AREAS} entries`);
  }
  const areas = value.areas.map((area: unknown) => {
    if (!area || typeof area !== 'object' || Array.isArray(area)) {
      throw new BadRequestException('Every area must be an object');
    }
    const item = area as Record<string, unknown>;
    if (typeof item.cityId !== 'string' || !UUID_PATTERN.test(item.cityId)) {
      throw new BadRequestException('Every area must have a valid cityId');
    }
    if (item.districtId !== undefined && item.districtId !== null &&
      (typeof item.districtId !== 'string' || !UUID_PATTERN.test(item.districtId))) {
      throw new BadRequestException('districtId must be a UUID or null');
    }
    return { city_id: item.cityId, district_id: (item.districtId as string | null | undefined) ?? null };
  });
  const areaKeys = areas.map(({ city_id, district_id }) => `${city_id}:${district_id ?? '*'}`);
  if (new Set(areaKeys).size !== areaKeys.length) {
    throw new BadRequestException('areas must not contain duplicates');
  }

  return {
    seller_type: value.sellerType,
    bio: (value.bio as string | null | undefined) ?? null,
    category_ids: categoryIds,
    areas,
  };
}
