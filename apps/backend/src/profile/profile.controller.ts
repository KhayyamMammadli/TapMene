import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/authenticated-user.js';
import { ProfileService } from './profile.service.js';
import { validateProfilePatch } from './update-profile.dto.js';

@ApiTags('profile')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller('me')
export class ProfileController {
  constructor(private readonly profiles: ProfileService) {}

  @Get()
  @ApiOkResponse({ description: 'Current user profile, restricted by Supabase RLS.' })
  get(@Req() request: AuthenticatedRequest) {
    return this.profiles.get(request.user);
  }

  @Patch()
  @ApiOkResponse({ description: 'Update allowed fields on the current user profile.' })
  update(@Req() request: AuthenticatedRequest, @Body() patch: unknown) {
    return this.profiles.update(request.user, validateProfilePatch(patch));
  }
}
