const { test } = require('node:test');
const assert = require('node:assert/strict');
const { BadRequestException } = require('@nestjs/common');
const { validateReceipt, validateSendImage, validateSendMessage, validateUuid } = require('../dist/chat/chat.dto.js');

const uuid = '00000000-0000-4000-8000-000000000001';

test('chat IDs, message bodies and receipts are strictly validated', () => {
  assert.equal(validateUuid(uuid, 'conversationId'), uuid);
  assert.throws(() => validateUuid('not-a-uuid', 'conversationId'), BadRequestException);
  assert.deepEqual(validateSendMessage({ clientMessageId: uuid, body: '  Salam  ' }), { clientMessageId: uuid, body: 'Salam' });
  assert.throws(() => validateSendMessage({ clientMessageId: uuid, body: '   ' }), BadRequestException);
  assert.throws(() => validateSendMessage({ clientMessageId: uuid, body: 'x'.repeat(4001) }), BadRequestException);
  assert.throws(() => validateSendMessage({ clientMessageId: uuid, body: 'Salam', senderId: uuid }), BadRequestException);
  assert.deepEqual(validateReceipt({ messageId: uuid, kind: 'read' }), { messageId: uuid, kind: 'read' });
  assert.throws(() => validateReceipt({ messageId: uuid, kind: 'sent' }), BadRequestException);
});

test('image chat metadata accepts only bounded private-storage paths and optional captions', () => {
  const uuid = '40000000-0000-4000-8000-000000000001';
  const attachmentPath = '10000000-0000-4000-8000-000000000001/20000000-0000-4000-8000-000000000001/40000000-0000-4000-8000-000000000001.jpg';
  assert.deepEqual(validateSendImage({ clientMessageId: uuid, attachmentPath, caption: '  Budur  ' }), {
    clientMessageId: uuid, attachmentPath, caption: 'Budur',
  });
  assert.deepEqual(validateSendImage({ clientMessageId: uuid, attachmentPath }), {
    clientMessageId: uuid, attachmentPath, caption: null,
  });
  assert.throws(() => validateSendImage({ clientMessageId: uuid, attachmentPath: '../public.jpg' }), BadRequestException);
  assert.throws(() => validateSendImage({ clientMessageId: uuid, attachmentPath, caption: 'x'.repeat(501) }), BadRequestException);
  assert.throws(() => validateSendImage({ clientMessageId: uuid, attachmentPath, publicUrl: 'https://example.invalid' }), BadRequestException);
});
