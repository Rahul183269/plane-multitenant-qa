
import { test, expect } from '@playwright/test';
import { PlaneApiClient } from '../api/planeApiClient';

const apiKey = process.env.PLANE_API_KEY;
const workspaceSlug =
  process.env.PLANE_WORKSPACE_SLUG || 'qa-automation-lab';

const projectId =
  process.env.PLANE_PROJECT_ID ||
  'dd6c761b-8a7b-4100-a7c5-d90939320dc4';

test.describe('Plane Work Item API Tests', () => {
  test.skip(!apiKey, 'PLANE_API_KEY is required');

  let client: PlaneApiClient;

  test.beforeEach(async () => {
    client = new PlaneApiClient();
    await client.initialize(apiKey);
  });

  test.afterEach(async () => {
    await client.dispose();
  });

  test('List work items in the QA project', async () => {
    const response = await client.listWorkItems(
      workspaceSlug,
      projectId
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toHaveProperty('data');
    expect(Array.isArray(body.data)).toBe(true);

    console.log('Work items returned:', body.data.length);
  });

  test('Create a work item through REST API', async () => {
    const title = `API Automation Test ${Date.now()}`;

    const response = await client.createWorkItem(
      workspaceSlug,
      projectId,
      title
    );

    expect(response.status()).toBe(201);

    const createdItem = await response.json();

    expect(createdItem.id).toBeTruthy();
    expect(createdItem.name).toBe(title);
    expect(createdItem.priority).toBe('medium');

    console.log('Created work item:', createdItem.identifier);
  });

  test('Retrieve an existing work item by ID', async () => {
    const listResponse = await client.listWorkItems(
      workspaceSlug,
      projectId
    );

    expect(listResponse.status()).toBe(200);

    const body = await listResponse.json();

    expect(body.data.length).toBeGreaterThan(0);

    const existingItem = body.data[0];

    const response = await client.getWorkItem(
      workspaceSlug,
      projectId,
      existingItem.id
    );

    expect(response.status()).toBe(200);

    const item = await response.json();

    expect(item.id).toBe(existingItem.id);
    expect(item.name).toBeTruthy();

    console.log('Retrieved work item:', item.identifier);
  });

  test('Update a work item priority through REST API', async () => {
    const title = `API Update Test ${Date.now()}`;

    const createResponse = await client.createWorkItem(
      workspaceSlug,
      projectId,
      title
    );

    expect(createResponse.status()).toBe(201);

    const createdItem = await createResponse.json();

    const updateResponse = await client.updateWorkItem(
      workspaceSlug,
      projectId,
      createdItem.id,
      { priority: 'high' }
    );

    expect(updateResponse.status()).toBe(200);

    const updatedItem = await updateResponse.json();

    expect(updatedItem.id).toBe(createdItem.id);
    expect(updatedItem.priority).toBe('high');

    console.log('Updated work item priority:', updatedItem.priority);
  });

  test('Reject work item creation with an invalid project ID', async () => {
    const response = await client.createWorkItem(
      workspaceSlug,
      '00000000-0000-0000-0000-000000000000',
      `Invalid Project Test ${Date.now()}`
    );

    expect(response.status()).toBe(403);

    console.log(
      'Invalid project request denied:',
      response.status()
    );
  });
});
