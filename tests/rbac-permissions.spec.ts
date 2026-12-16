
import { test, expect, request, APIRequestContext } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL =
  process.env.PLANE_API_BASE_URL || 'https://api.plane.so';

const OWNER_KEY = process.env.PLANE_API_KEY!;
const MEMBER_KEY = process.env.PLANE_MEMBER_API_KEY!;
const WORKSPACE = process.env.PLANE_WORKSPACE_SLUG!;
const PROJECT_ID = process.env.PLANE_PROJECT_ID!;

let ownerApi: APIRequestContext;
let memberApi: APIRequestContext;

test.beforeAll(async () => {
  if (!OWNER_KEY || !MEMBER_KEY || !WORKSPACE || !PROJECT_ID) {
    throw new Error('Missing required Plane API environment variables.');
  }

  ownerApi = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: {
      Accept: 'application/json',
      'X-Api-Key': OWNER_KEY,
    },
  });

  memberApi = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: {
      Accept: 'application/json',
      'X-Api-Key': MEMBER_KEY,
    },
  });
});

test.afterAll(async () => {
  await ownerApi?.dispose();
  await memberApi?.dispose();
});

test.describe('Plane Owner vs Member RBAC API Tests', () => {
  test('RBAC-001: Owner authentication is valid', async () => {
    const response = await ownerApi.get('/api/v2/users/me/');

    expect(response.status()).toBe(200);
    console.log('Owner authentication: SUCCESS');
  });

  test('RBAC-002: Member authentication is valid', async () => {
    const response = await memberApi.get('/api/v2/users/me/');

    expect(response.status()).toBe(200);
    console.log('Member authentication: SUCCESS');
  });

  test('RBAC-003: Owner can access the target project', async () => {
    const response = await ownerApi.get(
      `/api/v2/workspaces/${WORKSPACE}/projects/${PROJECT_ID}/`
    );

    expect(response.status()).toBe(200);
    console.log('Owner project access:', response.status());
  });

  test('RBAC-004: Member can access the target project', async () => {
    const response = await memberApi.get(
      `/api/v2/workspaces/${WORKSPACE}/projects/${PROJECT_ID}/`
    );

    expect(response.status()).toBe(200);
    console.log('Member project access:', response.status());
  });

  test('RBAC-005: Member can create a work item', async () => {
    const name = `RBAC Member API Test ${Date.now()}`;

    const response = await memberApi.post(
      `/api/v2/workspaces/${WORKSPACE}/projects/${PROJECT_ID}/work-items/`,
      {
        data: {
          name,
          priority: 'medium',
        },
      }
    );

    expect(response.status()).toBe(201);

    const body = await response.json();
    console.log('Member work-item creation:', response.status());
    console.log('Created work item:', body.data?.name || body.name || name);
  });
});
