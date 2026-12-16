
import { test } from '@playwright/test';
import { PlaneApiClient } from '../api/planeApiClient';

function env(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

test('Diagnose Workspace B Owner and Guest access', async () => {
  test.setTimeout(120000);

  const workspace = env('PLANE_B_WORKSPACE_SLUG');
  const project = env('PLANE_B_PROJECT_ID');

  const owner = new PlaneApiClient();
  const guest = new PlaneApiClient();

  try {
    console.log('\nInitializing Owner client...');
    await owner.initialize(env('PLANE_B_OWNER_API_KEY'));
    console.log('Owner client initialized.');

    console.log('\nInitializing Guest client...');
    await guest.initialize(env('PLANE_GUEST_API_KEY'));
    console.log('Guest client initialized.');

    const checks = [
      {
        name: 'Owner identity',
        run: () => owner.getCurrentUser()
      },
      {
        name: 'Guest identity',
        run: () => guest.getCurrentUser()
      },
      {
        name: 'Owner project access',
        run: () => owner.getProject(workspace, project)
      },
      {
        name: 'Guest project access',
        run: () => guest.getProject(workspace, project)
      },
      {
        name: 'Owner work-item list',
        run: () => owner.listWorkItems(workspace, project)
      },
      {
        name: 'Guest work-item list',
        run: () => guest.listWorkItems(workspace, project)
      }
    ];

    for (const check of checks) {
      console.log(`\nStarting: ${check.name}`);

      try {
        const response = await check.run();

        console.log(`${check.name}: HTTP ${response.status()}`);

        const body = await response.text();
        console.log(`Response: ${body.slice(0, 1000)}`);
      } catch (error) {
        console.error(`${check.name} ERROR:`, error);
      }
    }
  } finally {
    await owner.dispose();
    await guest.dispose();
  }
});
