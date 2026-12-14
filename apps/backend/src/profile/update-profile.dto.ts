import { ApiPropertyOptional } from '@nestjs/swagger';
import { BadRequestException } from '@nestjs/common';

export class UpdateProfileDto {
  @ApiPropertyOptional({ maxLength: 120 })
  full_name?: string;

  @ApiPropertyOptional({ maxLength: 1000 })
  bio?: string | null;

  @ApiPropertyOptional({ enum: ['buyer', 'seller'] })
  active_mode?: 'buyer' | 'seller';

  @ApiPropertyOptional({ type: Boolean })
  profile_completed?: boolean;
}

export function validateProfilePatch(input: unknown): UpdateProfileDto {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new BadRequestException('Request body must be an object');
  }
  const value = input as Record<string, unknown>;
  const allowed = new Set(['full_name', 'bio', 'active_mode', 'profile_completed']);
  if (Object.keys(value).some((key) => !allowed.has(key))) {
    throw new BadRequestException('Request contains unsupported profile fields');
  }
  if (Object.keys(value).length === 0) throw new BadRequestException('At least one field is required');
  if ('full_name' in value && (typeof value.full_name !== 'string' || value.full_name.trim().length < 1 || value.full_name.trim().length > 120)) {
    throw new BadRequestException('full_name must contain 1 to 120 characters');
  }
  if ('bio' in value && value.bio !== null && (typeof value.bio !== 'string' || value.bio.length > 1000)) {
    throw new BadRequestException('bio must be null or at most 1000 characters');
  }
  if ('active_mode' in value && value.active_mode !== 'buyer' && value.active_mode !== 'seller') {
    throw new BadRequestException('active_mode must be buyer or seller');
  }
  if ('profile_completed' in value && typeof value.profile_completed !== 'boolean') {
    throw new BadRequestException('profile_completed must be a boolean');
  }
  return value as UpdateProfileDto;
}
