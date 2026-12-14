const { test } = require('node:test');
const assert = require('node:assert/strict');

const CATEGORY = '30000000-0000-4000-8000-000000000051';
const CITY = '10000000-0000-4000-8000-000000000051';

test('request DTO accepts the supported limits and rejects invalid money, IDs, and extra fields', async () => {
  const { validateCreateRequest } = await import('../dist/requests/request.dto.js');
  const base = {
    category_id: CATEGORY,
    title: 'Telefon axtarıram',
    description: 'Minimum yaddaş tutumu və rəng barədə ətraflı məlumat.',
    min_price: 100,
    max_price: 900,
    condition: 'used',
    city_id: CITY,
    district_id: null,
    delivery_required: false,
    expires_in_days: 7,
  };
  assert.deepEqual(validateCreateRequest(base), base);
  assert.throws(() => validateCreateRequest({ ...base, max_price: 50 }), /Minimum qiymət/);
  assert.throws(() => validateCreateRequest({ ...base, category_id: 'not-a-uuid' }), /Kateqoriya/);
  assert.throws(() => validateCreateRequest({ ...base, expires_in_days: 2 }), /Bitmə müddəti/);
  assert.throws(() => validateCreateRequest({ ...base, unexpected: 'user_id' }), /Bütün sahələri/);
});

test('offer DTO enforces price, explanation, expiry, and delivery-fee consistency', async () => {
  const { validateCreateOffer } = await import('../dist/requests/request.dto.js');
  const base = {
    price: 250,
    explanation: 'Məhsul hazır vəziyyətdədir, zəmanət sənədi ilə təqdim olunur.',
    condition: 'new',
    delivery_available: true,
    delivery_fee: 5,
    expires_in_days: 14,
  };
  assert.deepEqual(validateCreateOffer(base), base);
  assert.throws(() => validateCreateOffer({ ...base, price: 0 }), /sıfırdan çox/);
  assert.throws(() => validateCreateOffer({ ...base, expires_in_days: 15 }), /Bitmə müddəti/);
  assert.throws(() => validateCreateOffer({ ...base, delivery_available: false }), /Çatdırılma söndürülübsə/);
});
