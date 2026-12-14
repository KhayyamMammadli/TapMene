import { BadRequestException, Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/authenticated-user.js';
import { CatalogService } from './catalog.service.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function validateCatalogUuid(value: string, field: string): string {
  if (!UUID_PATTERN.test(value)) throw new BadRequestException(`${field} must be a valid UUID`);
  return value;
}

@ApiTags('catalog')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('categories')
  @ApiQuery({ name: 'parentId', required: false, description: 'Parent category UUID; omitted returns top-level categories.' })
  @ApiOkResponse({ description: 'Active categories visible to the authenticated user.' })
  categories(@Req() request: AuthenticatedRequest, @Query('parentId') parentId?: string) {
    return this.catalog.categories(request.user, parentId ? validateCatalogUuid(parentId, 'parentId') : undefined);
  }

  @Get('locations/cities')
  @ApiOkResponse({ description: 'Active cities visible to the authenticated user.' })
  cities(@Req() request: AuthenticatedRequest) {
    return this.catalog.cities(request.user);
  }

  @Get('locations/cities/:cityId/districts')
  @ApiParam({ name: 'cityId', description: 'City UUID.' })
  @ApiOkResponse({ description: 'Active districts in the selected city.' })
  districts(@Req() request: AuthenticatedRequest, @Param('cityId') cityId: string) {
    return this.catalog.districts(request.user, validateCatalogUuid(cityId, 'cityId'));
  }
}
