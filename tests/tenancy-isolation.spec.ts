
import { test, expect } from '@playwright/test';
import { PlaneApiClient } from '../api/planeApiClient';

const apiKey = process.env.PLANE_API_KEY;

const workspaceSlug =
  process.env.PLANE_WORKSPACE_SLUG || 'qa-automation-lab';

const projectId =
  process.env.PLANE_PROJECT_ID ||
  'dd6c761b-8a7b-4100-a7c5-d90939320dc4';

const invalidId = '00000000-0000-0000-0000-000000000000';

test.describe('Plane Resource Isolation and IDOR Checks', () => {
  test.skip(!apiKey, 'PLANE_API_KEY is required');

  let client: PlaneApiClient;

  test.beforeEach(async () => {
    client = new PlaneApiClient();
    await client.initialize(apiKey);
  });

  test.afterEach(async () => {
    await client.dispose();
  });

  test('Authorized project access succeeds', async () => {
    const response = await client.getProject(
      workspaceSlug,
      projectId
    );

    expect(response.status()).toBe(200);

    const project = await response.json();

    expect(project.id).toBe(projectId);
    expect(project.name).toBe('Multi-Tenant QA Testing');

    console.log('Authorized project access verified.');
  });

  test('Random project ID cannot expose project data', async () => {
    const response = await client.getProject(
      workspaceSlug,
      invalidId
    );

    expect([403, 404]).toContain(response.status());

    console.log(
      'Random project access denied:',
      response.status()
    );
  });

  test('Random work-item ID cannot expose work-item data', async () => {
    const response = await client.getWorkItem(
      workspaceSlug,
      projectId,
      invalidId
    );

    expect([403, 404]).toContain(response.status());

    console.log(
      'Random work-item access denied:',
      response.status()
    );
  });

  test('Random work-item ID cannot be updated', async () => {
    const response = await client.updateWorkItem(
      workspaceSlug,
      projectId,
      invalidId,
      {
        priority: 'urgent',
      }
    );

    expect([403, 404]).toContain(response.status());

    console.log(
      'Random work-item update denied:',
      response.status()
    );
  });

  test('Returned work items belong to the requested project', async () => {
    const response = await client.listWorkItems(
      workspaceSlug,
      projectId
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);

    for (const item of body.data) {
      expect(item.project_id).toBe(projectId);
    }

    console.log(
      `Verified ${body.data.length} work items belong to the requested project.`
    );
  });
});
