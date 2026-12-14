import { BadRequestException } from '@nestjs/common';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BadRequestException('Məlumat formatı yanlışdır.');
  return value as Record<string, unknown>;
}

export function validateUuid(value: string, field: string) {
  if (!UUID_PATTERN.test(value)) throw new BadRequestException(`${field} düzgün deyil.`);
  return value;
}

export function validateSendMessage(value: unknown) {
  const input = record(value);
  if (Object.keys(input).some((key) => !['clientMessageId', 'body'].includes(key))) {
    throw new BadRequestException('Naməlum mesaj sahəsi göndərilib.');
  }
  if (typeof input.clientMessageId !== 'string' || !UUID_PATTERN.test(input.clientMessageId)) {
    throw new BadRequestException('clientMessageId UUID olmalıdır.');
  }
  if (typeof input.body !== 'string' || input.body.trim().length < 1 || input.body.trim().length > 4000) {
    throw new BadRequestException('Mesaj 1–4000 simvol olmalıdır.');
  }
  return { clientMessageId: input.clientMessageId, body: input.body.trim() };
}

export function validateReceipt(value: unknown) {
  const input = record(value);
  if (Object.keys(input).some((key) => !['messageId', 'kind'].includes(key))) {
    throw new BadRequestException('Naməlum təsdiq sahəsi göndərilib.');
  }
  if (typeof input.messageId !== 'string' || !UUID_PATTERN.test(input.messageId)) {
    throw new BadRequestException('messageId UUID olmalıdır.');
  }
  if (input.kind !== 'delivered' && input.kind !== 'read') {
    throw new BadRequestException('kind delivered və ya read olmalıdır.');
  }
  return { messageId: input.messageId, kind: input.kind as 'delivered' | 'read' };
}

export function validateSendImage(value: unknown) {
  const input = record(value);
  if (Object.keys(input).some((key) => !['clientMessageId', 'attachmentPath', 'caption'].includes(key))) {
    throw new BadRequestException('Naməlum şəkil mesajı sahəsi göndərilib.');
  }
  if (typeof input.clientMessageId !== 'string' || !UUID_PATTERN.test(input.clientMessageId)) {
    throw new BadRequestException('clientMessageId UUID olmalıdır.');
  }
  if (typeof input.attachmentPath !== 'string' || input.attachmentPath.length > 300
    || !/^[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$/i.test(input.attachmentPath)) {
    throw new BadRequestException('Şəkil yolu yanlışdır.');
  }
  if (input.caption !== undefined && input.caption !== null && (typeof input.caption !== 'string' || input.caption.trim().length > 500)) {
    throw new BadRequestException('Şəkil qeydi ən çox 500 simvol ola bilər.');
  }
  return { clientMessageId: input.clientMessageId, attachmentPath: input.attachmentPath, caption: typeof input.caption === 'string' ? input.caption.trim() : null };
}
