
import { test, expect } from '@playwright/test';
import { PlaneApiClient } from '../api/planeApiClient';

const workspaceSlug = process.env.PLANE_WORKSPACE_SLUG || 'qa-automation-lab';
const projectId =
  process.env.PLANE_PROJECT_ID ||
  'dd6c761b-8a7b-4100-a7c5-d90939320dc4';

test.describe('Plane API Authentication and Security', () => {
  test('API rejects requests without authentication', async () => {
    const client = new PlaneApiClient();

    await client.initialize();

    try {
      const response = await client.getCurrentUser();

      expect(response.status()).toBe(401);

      console.log('Unauthenticated request rejected:', response.status());
    } finally {
      await client.dispose();
    }
  });

  test('API rejects an invalid API key', async () => {
    const client = new PlaneApiClient();

    await client.initialize('invalid_test_api_key');

    try {
      const response = await client.getCurrentUser();

      expect(response.status()).toBe(401);

      console.log('Invalid API key rejected:', response.status());
    } finally {
      await client.dispose();
    }
  });

  test('Valid API key authenticates the Plane account', async () => {
    const apiKey = process.env.PLANE_API_KEY;

    test.skip(!apiKey, 'Set PLANE_API_KEY in .env to run this test');

    const client = new PlaneApiClient();

    await client.initialize(apiKey);

    try {
      const response = await client.getCurrentUser();

      expect(response.status()).toBe(200);

      const user = await response.json();

      expect(user).toBeTruthy();

      console.log('Authenticated Plane API user:', user.id);
    } finally {
      await client.dispose();
    }
  });

  test('Authenticated account can retrieve the QA project', async () => {
    const apiKey = process.env.PLANE_API_KEY;

    test.skip(!apiKey, 'Set PLANE_API_KEY in .env to run this test');

    const client = new PlaneApiClient();

    await client.initialize(apiKey);

    try {
      const response = await client.getProject(
        workspaceSlug,
        projectId
      );

      expect(response.status()).toBe(200);

      const project = await response.json();

      expect(project.id).toBe(projectId);
      expect(project.name).toBe('Multi-Tenant QA Testing');

      console.log('Plane project API verification successful.');
    } finally {
      await client.dispose();
    }
  });
});
