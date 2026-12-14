import { BadRequestException, Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/authenticated-user.js';
import { validateReceipt, validateSendImage, validateSendMessage, validateUuid } from './chat.dto.js';
import { ChatService } from './chat.service.js';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?Z$/;

@ApiTags('chat')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller()
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Get('conversations')
  @ApiOkResponse({ description: 'Conversations visible to the authenticated participant.' })
  conversations(@Req() request: AuthenticatedRequest) {
    return this.chat.conversations(request.user);
  }

  @Get('conversations/:conversationId/messages')
  @ApiParam({ name: 'conversationId', description: 'Conversation UUID.' })
  @ApiQuery({ name: 'limit', required: false, description: '1–50, defaults to 30.' })
  @ApiQuery({ name: 'before', required: false, description: 'ISO 8601 pagination cursor.' })
  @ApiOkResponse({ description: 'Newest participant-visible messages, returned newest first.' })
  messages(
    @Req() request: AuthenticatedRequest,
    @Param('conversationId') rawId: string,
    @Query('limit') rawLimit?: string,
    @Query('before') before?: string,
  ) {
    const conversationId = validateUuid(rawId, 'conversationId');
    const limit = rawLimit === undefined ? 30 : Number(rawLimit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new BadRequestException('limit 1–50 aralığında olmalıdır.');
    if (before && (!ISO_DATE_PATTERN.test(before) || Number.isNaN(Date.parse(before)))) throw new BadRequestException('Səhifə göstəricisi yanlışdır.');
    return this.chat.messages(request.user, conversationId, limit, before);
  }

  @Post('conversations/:conversationId/messages')
  @ApiOkResponse({ description: 'Idempotently sends a text message as the authenticated participant.' })
  send(
    @Req() request: AuthenticatedRequest,
    @Param('conversationId') rawId: string,
    @Body() body: unknown,
  ) {
    return this.chat.send(request.user, validateUuid(rawId, 'conversationId'), validateSendMessage(body));
  }

  @Post('conversations/:conversationId/images')
  @ApiOkResponse({ description: 'Records an image uploaded to participant-protected private conversation storage.' })
  sendImage(
    @Req() request: AuthenticatedRequest,
    @Param('conversationId') rawId: string,
    @Body() body: unknown,
  ) {
    return this.chat.sendImage(request.user, validateUuid(rawId, 'conversationId'), validateSendImage(body));
  }

  @Post('conversations/:conversationId/receipts')
  @ApiOkResponse({ description: 'Records delivered/read acknowledgement for incoming messages only.' })
  acknowledge(
    @Req() request: AuthenticatedRequest,
    @Param('conversationId') rawId: string,
    @Body() body: unknown,
  ) {
    return this.chat.acknowledge(request.user, validateUuid(rawId, 'conversationId'), validateReceipt(body));
  }
}
