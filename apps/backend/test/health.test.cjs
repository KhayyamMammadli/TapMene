const { test } = require('node:test');
const assert = require('node:assert/strict');

test('versioned health and OpenAPI endpoints respond over HTTP', async (t) => {
  const { createApplication } = await import('../dist/app.js');
  const app = await createApplication();
  await app.listen(0, '127.0.0.1');
  t.after(() => app.close());
  const address = app.getHttpServer().address();
  const base = `http://127.0.0.1:${address.port}`;
  const health = await fetch(`${base}/api/v1/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });
  const openapi = await fetch(`${base}/api/v1/docs-json`);
  assert.equal(openapi.status, 200);
  const spec = await openapi.json();
  assert.ok(spec.paths['/api/v1/health'].get);
  for (const path of [
    '/api/v1/categories',
    '/api/v1/locations/cities',
    '/api/v1/locations/cities/{cityId}/districts',
    '/api/v1/requests',
    '/api/v1/requests/{requestId}',
    '/api/v1/requests/{requestId}/offers',
    '/api/v1/offers/mine',
    '/api/v1/conversations',
    '/api/v1/conversations/{conversationId}/messages',
  ]) {
    assert.ok(spec.paths[path]?.get, `${path} is documented`);
    assert.ok(spec.paths[path].get.security?.some((item) => item.bearer), `${path} documents bearer auth`);
  }
  for (const [path, method] of [
    ['/api/v1/requests', 'post'],
    ['/api/v1/requests/{requestId}', 'patch'],
    ['/api/v1/requests/{requestId}/pause', 'post'],
    ['/api/v1/requests/{requestId}/resume', 'post'],
    ['/api/v1/requests/{requestId}/close', 'post'],
    ['/api/v1/requests/{requestId}/offers', 'post'],
    ['/api/v1/offers/{offerId}', 'patch'],
    ['/api/v1/offers/{offerId}/accept', 'post'],
    ['/api/v1/offers/{offerId}/reject', 'post'],
    ['/api/v1/offers/{offerId}/withdraw', 'post'],
    ['/api/v1/conversations/{conversationId}/messages', 'post'],
    ['/api/v1/conversations/{conversationId}/receipts', 'post'],
  ]) {
    assert.ok(spec.paths[path]?.[method], `${method.toUpperCase()} ${path} is documented`);
    assert.ok(spec.paths[path][method].security?.some((item) => item.bearer), `${method.toUpperCase()} ${path} requires bearer auth`);
  }
  const me = await fetch(`${base}/api/v1/me`);
  assert.equal(me.status, 401);
  for (const path of [
    '/api/v1/categories',
    '/api/v1/locations/cities',
    '/api/v1/locations/cities/00000000-0000-4000-8000-000000000001/districts',
    '/api/v1/me/seller',
    '/api/v1/requests',
    '/api/v1/requests/00000000-0000-4000-8000-000000000001',
    '/api/v1/offers/mine',
    '/api/v1/me/seller',
    '/api/v1/conversations',
    '/api/v1/conversations/00000000-0000-4000-8000-000000000001/messages',
  ]) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 401, `${path} requires authentication`);
  }
  const sellerSave = await fetch(`${base}/api/v1/me/seller`, { method: 'PUT', body: '{}' });
  assert.equal(sellerSave.status, 401, 'seller setup writes require authentication');
  assert.ok(spec.paths['/api/v1/me/seller'].put);
  assert.ok(spec.paths['/api/v1/me/seller'].put.security?.some((item) => item.bearer));
  const requestCreate = await fetch(`${base}/api/v1/requests`, { method: 'POST', body: '{}' });
  assert.equal(requestCreate.status, 401, 'request writes require authentication');
  for (const [path, method] of [
    ['/api/v1/conversations/00000000-0000-4000-8000-000000000001/messages', 'POST'],
    ['/api/v1/conversations/00000000-0000-4000-8000-000000000001/receipts', 'POST'],
  ]) {
    const response = await fetch(`${base}${path}`, { method, body: '{}' });
    assert.equal(response.status, 401, `${method} ${path} requires authentication`);
  }
});
