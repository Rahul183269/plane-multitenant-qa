import { test, expect } from '@playwright/test';
import { tenants, users } from '../test-data/tenants';

test('Tenant test data should be configured correctly', async () => {
  expect(tenants.alpha.name).toBe('Organization Alpha');
  expect(tenants.beta.name).toBe('Organization Beta');

  expect(users.admin.role).toBe('Admin');
  expect(users.member.role).toBe('Member');
  expect(users.guest.role).toBe('Guest');
});