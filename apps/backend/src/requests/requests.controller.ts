import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/authenticated-user.js';
import {
  validateCreateOffer,
  validateCreateRequest,
  validateUpdateRequest,
} from './request.dto.js';
import { RequestsService } from './requests.service.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?Z$/;

function uuid(value: string, field: string) {
  if (!UUID_PATTERN.test(value)) throw new BadRequestException(`${field} düzgün deyil.`);
  return value;
}

function validated<T>(fn: () => T): T {
  try { return fn(); } catch (error) {
    if (error instanceof Error) throw new BadRequestException(error.message);
    throw error;
  }
}

@ApiTags('requests and offers')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller()
export class RequestsController {
  constructor(private readonly requests: RequestsService) {}

  @Get('requests')
  @ApiQuery({ name: 'scope', required: false, enum: ['mine', 'matching', 'all'] })
  @ApiQuery({ name: 'limit', required: false, description: '1–50; defaults to 20.' })
  @ApiQuery({ name: 'before', required: false, description: 'ISO 8601 cursor by created_at.' })
  @ApiQuery({ name: 'q', required: false, description: 'Title search, maximum 100 characters.' })
  @ApiOkResponse({ description: 'RLS-filtered buyer requests for the selected scope.' })
  list(
    @Req() request: AuthenticatedRequest,
    @Query('scope') rawScope?: string,
    @Query('limit') rawLimit?: string,
    @Query('before') before?: string,
    @Query('q') search?: string,
  ) {
    const scope = rawScope ?? 'all';
    if (!['mine', 'matching', 'all'].includes(scope)) throw new BadRequestException('Sorğu siyahısı filtri yanlışdır.');
    const limit = rawLimit === undefined ? 20 : Number(rawLimit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new BadRequestException('limit 1–50 aralığında olmalıdır.');
    if (before && (!ISO_DATE_PATTERN.test(before) || Number.isNaN(Date.parse(before)))) throw new BadRequestException('Səhifə göstəricisi yanlışdır.');
    if (search && (search.length > 100 || !search.trim())) throw new BadRequestException('Axtarış mətni 1–100 simvol olmalıdır.');
    return this.requests.list(request.user, scope as 'mine' | 'matching' | 'all', limit, before, search?.trim());
  }

  @Post('requests')
  @ApiOkResponse({ description: 'Creates an active request; the actor is derived from the verified JWT.' })
  create(@Req() request: AuthenticatedRequest, @Body() body: unknown) {
    return this.requests.create(request.user, validated(() => validateCreateRequest(body)));
  }

  @Get('requests/:requestId')
  @ApiParam({ name: 'requestId', description: 'Request UUID.' })
  @ApiOkResponse({ description: 'Request detail visible under participant and active-feed policies.' })
  get(@Req() request: AuthenticatedRequest, @Param('requestId') requestId: string) {
    return this.requests.get(request.user, uuid(requestId, 'requestId'));
  }

  @Patch('requests/:requestId')
  update(@Req() request: AuthenticatedRequest, @Param('requestId') requestId: string, @Body() body: unknown) {
    return this.requests.update(request.user, uuid(requestId, 'requestId'), validated(() => validateUpdateRequest(body)));
  }

  @Post('requests/:requestId/pause')
  pauseRequest(@Req() request: AuthenticatedRequest, @Param('requestId') id: string) {
    return this.requests.transitionRequest(request.user, uuid(id, 'requestId'), 'pause');
  }

  @Post('requests/:requestId/resume')
  resumeRequest(@Req() request: AuthenticatedRequest, @Param('requestId') id: string) {
    return this.requests.transitionRequest(request.user, uuid(id, 'requestId'), 'resume');
  }

  @Post('requests/:requestId/close')
  closeRequest(@Req() request: AuthenticatedRequest, @Param('requestId') id: string) {
    return this.requests.transitionRequest(request.user, uuid(id, 'requestId'), 'close');
  }

  @Get('requests/:requestId/offers')
  listOffers(@Req() request: AuthenticatedRequest, @Param('requestId') requestId: string) {
    return this.requests.listOffers(request.user, uuid(requestId, 'requestId'));
  }

  @Post('requests/:requestId/offers')
  createOffer(@Req() request: AuthenticatedRequest, @Param('requestId') requestId: string, @Body() body: unknown) {
    return this.requests.createOffer(request.user, uuid(requestId, 'requestId'), validated(() => validateCreateOffer(body)));
  }

  @Get('offers/mine')
  myOffers(@Req() request: AuthenticatedRequest) {
    return this.requests.myOffers(request.user);
  }

  @Patch('offers/:offerId')
  updateOffer(@Req() request: AuthenticatedRequest, @Param('offerId') offerId: string, @Body() body: unknown) {
    return this.requests.updateOffer(request.user, uuid(offerId, 'offerId'), validated(() => validateCreateOffer(body)));
  }

  @Post('offers/:offerId/withdraw')
  withdrawOffer(@Req() request: AuthenticatedRequest, @Param('offerId') id: string) {
    return this.requests.transitionOffer(request.user, uuid(id, 'offerId'), 'withdraw');
  }

  @Post('offers/:offerId/reject')
  rejectOffer(@Req() request: AuthenticatedRequest, @Param('offerId') id: string) {
    return this.requests.transitionOffer(request.user, uuid(id, 'offerId'), 'reject');
  }

  @Post('offers/:offerId/accept')
  acceptOffer(@Req() request: AuthenticatedRequest, @Param('offerId') id: string) {
    return this.requests.acceptOffer(request.user, uuid(id, 'offerId'));
  }
}
