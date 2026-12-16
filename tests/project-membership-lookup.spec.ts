
import { test, expect, request } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL =
  process.env.PLANE_API_BASE_URL || 'https://api.plane.so';

const OWNER_KEY = process.env.PLANE_API_KEY!;
const WORKSPACE = process.env.PLANE_WORKSPACE_SLUG!;
const PROJECT_ID = process.env.PLANE_PROJECT_ID!;

const MEMBER_EMAIL = 'rjvirat79@gmail.com';

test('Find Member project membership by email', async () => {
  expect(OWNER_KEY).toBeTruthy();

  const api = await request.newContext({
    baseURL: BASE_URL,
    extraHTTPHeaders: {
      Accept: 'application/json',
      'X-Api-Key': OWNER_KEY,
    },
  });

  try {
    const response = await api.get(
      `/api/v2/workspaces/${WORKSPACE}/projects/${PROJECT_ID}/members/`,
      {
        params: {
          search: MEMBER_EMAIL,
          expand: 'member',
          per_page: 50,
        },
      }
    );

    expect(response.status()).toBe(200);

    const body = await response.json();
    const members = body.data ?? [];

    const target = members.find(
      (item: any) =>
        item.member?.email?.toLowerCase() ===
        MEMBER_EMAIL.toLowerCase()
    );

    expect(
      target,
      `No project membership found for ${MEMBER_EMAIL}`
    ).toBeTruthy();

    console.log('Member email:', target.member.email);
    console.log('Project membership ID:', target.id);
    console.log('User ID:', target.member_id);
    console.log('Current project role:', target.role);
  } finally {
    await api.dispose();
  }
});
