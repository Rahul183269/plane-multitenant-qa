

import { test, expect, request, APIRequestContext } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`${name} is missing or empty.`);
  }

  if (/[\u0000-\u001F\u007F]/.test(value)) {
    throw new Error(`${name} contains invalid control characters. Check the GitHub Actions secret.`);
  }

  return value;
}

const BASE_URL = process.env.PLANE_API_BASE_URL?.trim() || 'https://api.plane.so';
const OWNER_KEY = requiredEnv('PLANE_API_KEY');
const MEMBER_KEY = requiredEnv('PLANE_MEMBER_API_KEY');
const WORKSPACE = requiredEnv('PLANE_WORKSPACE_SLUG');
const PROJECT_ID = requiredEnv('PLANE_PROJECT_ID');

let ownerApi: APIRequestContext;
let memberApi: APIRequestContext;

test.beforeAll(async () => {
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
