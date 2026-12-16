
import { test, expect, request, APIRequestContext } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL = process.env.PLANE_API_BASE_URL || 'https://api.plane.so';
const WORKSPACE = process.env.PLANE_WORKSPACE_SLUG!;
const PROJECT_ID = process.env.PLANE_PROJECT_ID!;

let ownerApi: APIRequestContext;
let memberApi: APIRequestContext;

test.beforeAll(async () => {
  ownerApi = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: {
      Accept: 'application/json',
      'X-Api-Key': process.env.PLANE_API_KEY!,
    },
  });

  memberApi = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: {
      Accept: 'application/json',
      'X-Api-Key': process.env.PLANE_MEMBER_API_KEY!,
    },
  });
});

test.afterAll(async () => {
  await ownerApi.dispose();
  await memberApi.dispose();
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

    console.log('Owner can change roles, invite and remove project members.');
  });

  test('RBAC-013: Contributor lacks member-management permissions', async () => {
    const response = await memberApi.get(permissionsUrl);
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.relation).toBe('contributor');
    expect(body.permission_grants).not.toContain('project_member:change_role');
    expect(body.permission_grants).not.toContain('project_member:invite');
    expect(body.permission_grants).not.toContain('project_member:remove');

    console.log('Contributor cannot change roles, invite or remove project members.');
  });
});
