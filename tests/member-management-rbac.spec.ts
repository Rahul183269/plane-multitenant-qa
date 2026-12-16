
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

const permissionsUrl =
  `/api/v2/workspaces/${WORKSPACE}/projects/${PROJECT_ID}/permissions/me/`;

test.describe('Project Member Management RBAC', () => {
  test('RBAC-012: Owner has member-management permissions', async () => {
    const response = await ownerApi.get(permissionsUrl);
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.permission_grants).toContain('project_member:change_role');
    expect(body.permission_grants).toContain('project_member:invite');
    expect(body.permission_grants).toContain('project_member:remove');

    console.log('Owner member-management permissions verified.');
  });

  test('RBAC-013: Contributor lacks member-management permissions', async () => {
    const response = await memberApi.get(permissionsUrl);
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.relation).toBe('contributor');
    expect(body.permission_grants).not.toContain('project_member:change_role');
    expect(body.permission_grants).not.toContain('project_member:invite');
    expect(body.permission_grants).not.toContain('project_member:remove');

    console.log('Contributor member-management restrictions verified.');
  });
});
