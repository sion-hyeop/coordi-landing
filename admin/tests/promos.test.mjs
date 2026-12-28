import test from 'node:test';
import assert from 'node:assert/strict';
import { couponLink } from '../app/views/promos.js';

test('the link of a coupon is the web app with the code in its address', () => {
  assert.equal(couponLink('KNIT-2026'), 'https://coordi.dev/?coupon=KNIT-2026');
  const u = new URL(couponLink('A_B-9'));
  assert.equal(u.origin + u.pathname, 'https://coordi.dev/');
  assert.equal(u.searchParams.get('coupon'), 'A_B-9');
});
