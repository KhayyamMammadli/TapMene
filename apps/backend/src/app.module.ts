import { Controller, Get, Module } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from './auth/supabase-auth.guard.js';
import { ProfileController } from './profile/profile.controller.js';
import { ProfileService } from './profile/profile.service.js';
import { CatalogController } from './catalog/catalog.controller.js';
import { CatalogService } from './catalog/catalog.service.js';
import { SellerProfileController } from './seller/seller-profile.controller.js';
import { SellerProfileService } from './seller/seller-profile.service.js';
import { RequestsController } from './requests/requests.controller.js';
import { RequestsService } from './requests/requests.service.js';
import { ChatController } from './chat/chat.controller.js';
import { ChatService } from './chat/chat.service.js';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOkResponse({ description: 'Process is running; does not check external dependencies.' })
  health(): { status: 'ok' } {
    return { status: 'ok' };
  }
}

@Module({
  controllers: [HealthController, ProfileController, CatalogController, SellerProfileController, RequestsController, ChatController],
  providers: [SupabaseAuthGuard, ProfileService, CatalogService, SellerProfileService, RequestsService, ChatService],
})
export class AppModule {}
