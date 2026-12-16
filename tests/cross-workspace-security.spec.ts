
import { test, expect } from '@playwright/test';
import { PlaneApiClient } from '../api/planeApiClient';

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value || /[\u0000-\u001F\u007F]/.test(value)) {
    throw new Error(`Missing or invalid environment variable: ${name}`);
  }

  return value;
}

const workspaceA = requiredEnv('PLANE_WORKSPACE_SLUG');
const projectA = requiredEnv('PLANE_PROJECT_ID');

const workspaceB = requiredEnv('PLANE_B_WORKSPACE_SLUG');
const projectB = requiredEnv('PLANE_B_PROJECT_ID');

const memberKey = requiredEnv('PLANE_MEMBER_API_KEY');
const guestKey = requiredEnv('PLANE_GUEST_API_KEY');
const ownerBKey = requiredEnv('PLANE_B_OWNER_API_KEY');

const clients = {
  member: new PlaneApiClient(),
  guest: new PlaneApiClient(),
  ownerB: new PlaneApiClient()
};

let workspaceAWorkItemId: string;
let workspaceBWorkItemId: string;

test.describe('Cross-Workspace Security and IDOR Tests', () => {
  test.beforeAll(async () => {
    await clients.member.initialize(memberKey);
    await clients.guest.initialize(guestKey);
    await clients.ownerB.initialize(ownerBKey);

    // Obtain a real Workspace A work-item ID.
    const responseA = await clients.member.listWorkItems(
      workspaceA,
      projectA
    );

    expect(responseA.status()).toBe(200);

    const bodyA = await responseA.json();

    const itemA = bodyA.data?.[0];

    expect(itemA, 'Workspace A must contain a work item').toBeTruthy();

    workspaceAWorkItemId = itemA.id;

    // Obtain the real TBST-1 work-item ID using Workspace B Owner.
    const responseB = await clients.ownerB.listWorkItems(
      workspaceB,
      projectB
    );

    expect(responseB.status()).toBe(200);

    const bodyB = await responseB.json();

    const itemB = bodyB.data?.find(
      (item: { identifier?: string }) => item.identifier === 'TBST-1'
    );

    expect(itemB, 'TBST-1 must exist in Workspace B').toBeTruthy();

    workspaceBWorkItemId = itemB.id;

    console.log('Workspace A test item:', workspaceAWorkItemId);
    console.log('Workspace B test item:', workspaceBWorkItemId);
  });

  test.afterAll(async () => {
    await clients.member.dispose();
    await clients.guest.dispose();
    await clients.ownerB.dispose();
  });

  test('XWS-001 Member can access authorized Workspace A project', async () => {
    const response = await clients.member.getProject(
      workspaceA,
      projectA
    );

    expect(response.status()).toBe(200);
  });

  test('XWS-002 Member cannot access private Workspace B project', async () => {
    const response = await clients.member.getProject(
      workspaceB,
      projectB
    );

    expect([403, 404]).toContain(response.status());
  });

  test('XWS-003 Guest can access authorized Workspace B project', async () => {
    const response = await clients.guest.getProject(
      workspaceB,
      projectB
    );

    expect(response.status()).toBe(200);
  });

  test('XWS-004 Guest cannot access private Workspace A project', async () => {
    const response = await clients.guest.getProject(
      workspaceA,
      projectA
    );

    expect([403, 404]).toContain(response.status());
  });

  test('XWS-005 Member cannot retrieve Workspace B work item', async () => {
    const response = await clients.member.getWorkItem(
      workspaceB,
      projectB,
      workspaceBWorkItemId
    );

    expect([403, 404]).toContain(response.status());
  });

  test('XWS-006 Guest cannot retrieve Workspace A work item', async () => {
    const response = await clients.guest.getWorkItem(
      workspaceA,
      projectA,
      workspaceAWorkItemId
    );

    expect([403, 404]).toContain(response.status());
  });

  test('XWS-007 Member cannot modify Workspace B work item', async () => {
    const response = await clients.member.updateWorkItem(
      workspaceB,
      projectB,
      workspaceBWorkItemId,
      { priority: 'urgent' }
    );

    expect([403, 404]).toContain(response.status());
  });

  test('XWS-008 Guest cannot modify Workspace A work item', async () => {
    const response = await clients.guest.updateWorkItem(
      workspaceA,
      projectA,
      workspaceAWorkItemId,
      { priority: 'urgent' }
    );

    expect([403, 404]).toContain(response.status());
  });
});
