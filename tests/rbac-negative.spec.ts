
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

const projectUrl = `/api/v2/workspaces/${WORKSPACE}/projects/${PROJECT_ID}/`;
const permissionsUrl = `${projectUrl}permissions/me/`;
const grantsUrl = `/api/v2/workspaces/${WORKSPACE}/permissions/grants/`;

test.describe('Plane Negative RBAC Validation', () => {
  test('RBAC-006: Owner has admin project relation', async () => {
    const response = await ownerApi.get(permissionsUrl);
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.relation).toBe('admin');
    expect(body.permission_grants).toContain('project:manage');
    expect(body.permission_grants).toContain('project:edit');

    console.log('Owner relation:', body.relation);
    console.log('Owner project management permission verified.');
  });

  test('RBAC-007: Member has contributor project relation', async () => {
    const response = await memberApi.get(permissionsUrl);
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.relation).toBe('contributor');
    expect(body.permission_grants).toContain('project:view');
    expect(body.permission_grants).not.toContain('project:manage');
    expect(body.permission_grants).not.toContain('project:edit');

    console.log('Member relation:', body.relation);
    console.log('Member restricted permissions verified.');
  });

  test('RBAC-008: Owner can list project permission grants', async () => {
    const response = await ownerApi.get(grantsUrl, {
      params: {
        resource_type: 'project',
        resource_id: PROJECT_ID,
      },
    });

    expect(response.status()).toBe(200);
    console.log('Owner grant access:', response.status());
  });

  test('RBAC-009: Member cannot list project permission grants', async () => {
    const response = await memberApi.get(grantsUrl, {
      params: {
        resource_type: 'project',
        resource_id: PROJECT_ID,
      },
    });

    expect(response.status()).toBe(403);
    console.log('Member grant access correctly denied:', response.status());
  });

  test('RBAC-010: Owner can update project with unchanged name', async () => {
    const getResponse = await ownerApi.get(projectUrl);
    expect(getResponse.status()).toBe(200);

    const project = await getResponse.json();
    const projectName = project.name ?? project.data?.name;
    expect(projectName).toBeTruthy();

    const updateResponse = await ownerApi.patch(projectUrl, {
      data: { name: projectName },
    });

    console.log('Owner project update:', updateResponse.status());
    expect(updateResponse.status()).toBe(200);
  });

  test('RBAC-011: Member cannot update project settings', async () => {
    const getResponse = await memberApi.get(projectUrl);
    expect(getResponse.status()).toBe(200);

    const project = await getResponse.json();
    const projectName = project.name ?? project.data?.name;
    expect(projectName).toBeTruthy();

    const updateResponse = await memberApi.patch(projectUrl, {
      data: { name: projectName },
    });

    console.log('Member project update:', updateResponse.status());
    expect(updateResponse.status()).toBe(403);
  });
});
