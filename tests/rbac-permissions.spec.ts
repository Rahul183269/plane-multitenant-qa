
import { test, expect } from '@playwright/test';
import { PlaneApiClient } from '../api/planeApiClient';

const apiKey = process.env.PLANE_API_KEY;

const workspaceSlug =
  process.env.PLANE_WORKSPACE_SLUG || 'qa-automation-lab';

const projectId =
  process.env.PLANE_PROJECT_ID ||
  'dd6c761b-8a7b-4100-a7c5-d90939320dc4';

test.describe('Plane API Access Control Tests', () => {

  test('Unauthenticated user cannot retrieve account details', async () => {
    const client = new PlaneApiClient();
    await client.initialize();

    try {
      const response = await client.getCurrentUser();

      expect([401, 403]).toContain(response.status());

      console.log('Unauthenticated account access denied.');
    } finally {
      await client.dispose();
    }
  });

  test('Invalid credentials cannot retrieve account details', async () => {
    const client = new PlaneApiClient();
    await client.initialize('invalid_test_api_key');

    try {
      const response = await client.getCurrentUser();

      expect([401, 403]).toContain(response.status());

      console.log('Invalid credentials rejected.');
    } finally {
      await client.dispose();
    }
  });

  test('Unauthenticated user cannot create a work item', async () => {
    const client = new PlaneApiClient();
    await client.initialize();

    try {
      const response = await client.createWorkItem(
        workspaceSlug,
        projectId,
        `Unauthorized Test ${Date.now()}`
      );

      expect([401, 403]).toContain(response.status());

      console.log('Unauthenticated creation denied.');
    } finally {
      await client.dispose();
    }
  });

  test('Invalid credentials cannot create a work item', async () => {
    const client = new PlaneApiClient();
    await client.initialize('invalid_test_api_key');

    try {
      const response = await client.createWorkItem(
        workspaceSlug,
        projectId,
        `Invalid Token Test ${Date.now()}`
      );

      expect([401, 403]).toContain(response.status());

      console.log('Invalid-token creation denied.');
    } finally {
      await client.dispose();
    }
  });

  test('Authenticated user can access the authorized project', async () => {
    test.skip(!apiKey, 'PLANE_API_KEY is required');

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

      console.log('Authenticated project access verified.');
    } finally {
      await client.dispose();
    }
  });

});
