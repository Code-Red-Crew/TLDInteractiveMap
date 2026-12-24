import { expect, it } from 'vitest';
import { DONATION_ADDRESS } from './donations';

it('has a complete donation address', () => {
  expect(DONATION_ADDRESS).toMatch(/^0x[0-9a-fA-F]{40}$/);
});
