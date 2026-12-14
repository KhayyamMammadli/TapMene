import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/authenticated-user.js';
import { validateSellerSetup } from './seller-setup.dto.js';
import { SellerProfileService } from './seller-profile.service.js';

@ApiTags('seller profile')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller('me/seller')
export class SellerProfileController {
  constructor(private readonly sellers: SellerProfileService) {}

  @Get()
  @ApiOkResponse({ description: 'Current user seller profile and selected categories and service areas.' })
  get(@Req() request: AuthenticatedRequest) {
    return this.sellers.get(request.user);
  }

  @Put()
  @ApiOkResponse({ description: 'Atomically replace the current user seller setup.' })
  save(@Req() request: AuthenticatedRequest, @Body() body: unknown) {
    return this.sellers.save(request.user, validateSellerSetup(body));
  }
}
