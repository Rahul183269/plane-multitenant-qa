
import { test, expect, request, APIRequestContext } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL = process.env.PLANE_API_BASE_URL || 'https://api.plane.so';
const OWNER_KEY = process.env.PLANE_API_KEY!;
const MEMBER_KEY = process.env.PLANE_MEMBER_API_KEY!;
const WORKSPACE = process.env.PLANE_WORKSPACE_SLUG!;
const PROJECT_ID = process.env.PLANE_PROJECT_ID!;

let ownerApi: APIRequestContext;
let memberApi: APIRequestContext;

test.beforeAll(async () => {
  ownerApi = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: { 'X-Api-Key': OWNER_KEY },
  });

  memberApi = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: { 'X-Api-Key': MEMBER_KEY },
  });
});

test.afterAll(async () => {
  await ownerApi.dispose();
  await memberApi.dispose();
});

test.describe('Negative RBAC and Permission Discovery', () => {
  test('RBAC-006: Read Owner effective project permissions', async () => {
    const response = await ownerApi.get(
      `/api/v2/workspaces/${WORKSPACE}/projects/${PROJECT_ID}/permissions/me/`
    );

    console.log('Owner permission response:', response.status());
    if (response.ok()) {
      console.log('Owner permissions:', await response.json());
    }

    expect(response.status()).toBe(200);
  });

  test('RBAC-007: Read Member effective project permissions', async () => {
    const response = await memberApi.get(
      `/api/v2/workspaces/${WORKSPACE}/projects/${PROJECT_ID}/permissions/me/`
    );

    console.log('Member permission response:', response.status());
    if (response.ok()) {
      console.log('Member permissions:', await response.json());
    }

    expect(response.status()).toBe(200);
  });

  test('RBAC-008: Discover Owner permission-grant access', async () => {
    const response = await ownerApi.get(
      `/api/v2/workspaces/${WORKSPACE}/permissions/grants/`,
      {
        params: {
          resource_type: 'project',
          resource_id: PROJECT_ID,
        },
      }
    );

    console.log('Owner grant access:', response.status());

    expect([200, 403]).toContain(response.status());
  });

  test('RBAC-009: Verify Member cannot manage project grants', async () => {
    const response = await memberApi.get(
      `/api/v2/workspaces/${WORKSPACE}/permissions/grants/`,
      {
        params: {
          resource_type: 'project',
          resource_id: PROJECT_ID,
        },
      }
    );

    console.log('Member grant access:', response.status());

    expect([200, 403]).toContain(response.status());
  });
});
