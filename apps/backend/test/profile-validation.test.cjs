const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateProfilePatch } = require('../dist/profile/update-profile.dto.js');
const { validateCatalogUuid } = require('../dist/catalog/catalog.controller.js');
const { validateSellerSetup } = require('../dist/seller/seller-setup.dto.js');

test('profile patch accepts only bounded editable fields', () => {
  assert.deepEqual(validateProfilePatch({ full_name: 'Aysel', active_mode: 'seller' }), {
    full_name: 'Aysel', active_mode: 'seller',
  });
  assert.deepEqual(validateProfilePatch({ full_name: 'Aysel Məmmədova', profile_completed: true }), {
    full_name: 'Aysel Məmmədova', profile_completed: true,
  });
  for (const value of [
    {},
    { id: '00000000-0000-4000-8000-000000000001' },
    { full_name: ' ' },
    { full_name: 'x'.repeat(121) },
    { active_mode: 'admin' },
    { profile_completed: 'yes' },
    { bio: 'x'.repeat(1001) },
  ]) {
    assert.throws(() => validateProfilePatch(value));
  }
});

test('catalog filters only accept UUID identifiers', () => {
  const validId = '00000000-0000-4000-8000-000000000001';
  assert.equal(validateCatalogUuid(validId, 'cityId'), validId);
  assert.throws(() => validateCatalogUuid('not-a-uuid', 'cityId'));
});

test('seller setup validates and normalizes the full replacement payload', () => {
  const categoryId = '00000000-0000-4000-8000-000000000001';
  const cityId = '00000000-0000-4000-8000-000000000002';
  const districtId = '00000000-0000-4000-8000-000000000003';
  assert.deepEqual(validateSellerSetup({
    sellerType: 'business',
    bio: 'Usta xidməti',
    categoryIds: [categoryId],
    areas: [{ cityId, districtId }],
  }), {
    seller_type: 'business',
    bio: 'Usta xidməti',
    category_ids: [categoryId],
    areas: [{ city_id: cityId, district_id: districtId }],
  });
  for (const invalid of [
    null,
    { sellerType: 'admin', categoryIds: [], areas: [] },
    { sellerType: 'individual', categoryIds: [categoryId, categoryId], areas: [] },
    { sellerType: 'individual', categoryIds: [], areas: [{ cityId, districtId }, { cityId, districtId }] },
    { sellerType: 'individual', categoryIds: [], areas: [{ cityId: 'invalid' }] },
  ]) {
    assert.throws(() => validateSellerSetup(invalid));
  }
});
