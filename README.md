# Plane SaaS Multi-Workspace QA Automation Framework

![CI](https://github.com/Rahul183269/plane-multitenant-qa/actions/workflows/ci.yml/badge.svg)
![Playwright](https://img.shields.io/badge/Playwright-1.66.0-45ba4b)
![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-blue)
![API Testing](https://img.shields.io/badge/API-REST-orange)
![CI](https://img.shields.io/badge/CI-GitHub%20Actions-success)

A multi-workspace SaaS QA automation framework built with Playwright and TypeScript to validate authentication, REST API behavior, role-based access control, resource authorization, and cross-workspace security in Plane.

## Project Objectives

- Automate REST API testing using Playwright.
- Validate authenticated and unauthenticated API access.
- Verify work-item CRUD operations.
- Test Owner, Contributor, and Guest access behavior.
- Validate project membership permissions.
- Test cross-workspace resource access restrictions.
- Integrate automated regression tests with GitHub Actions.
- Generate Playwright HTML reports.

## Technology Stack

| Technology | Purpose |
|---|---|
| Playwright | API and browser automation |
| TypeScript | Programming language |
| REST API | Backend testing |
| Plane | SaaS application under test |
| Node.js | Runtime |
| GitHub | Source control |
| GitHub Actions | CI/CD |

## Test Environment

The project uses two real Plane workspaces and three user accounts.

| Workspace | Account | Role |
|---|---|---|
| QA Automation Lab | Original account | Owner |
| QA Automation Lab | Second account | Contributor |
| QA Tenant Beta | Original account | Owner |
| QA Tenant Beta | Third account | Guest |

The workspaces contain separate projects and test resources.

## Architecture

```text
plane-multitenant-qa/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── api/
│   └── planeApiClient.ts
│
├── auth/
│   └── plane-auth.json
│
├── fixtures/
│   └── auth.fixture.ts
│
├── pages/
│   ├── ProjectPage.ts
│   └── WorkItemsPage.ts
│
├── test-data/
│   └── tenants.ts
│
├── tests/
│   ├── api-security.spec.ts
│   ├── work-items-api.spec.ts
│   ├── tenancy-isolation.spec.ts
│   ├── rbac-permissions.spec.ts
│   ├── rbac-negative.spec.ts
│   ├── project-membership-lookup.spec.ts
│   ├── member-management-rbac.spec.ts
│   ├── cross-workspace-security.spec.ts
│   ├── auth.setup.spec.ts
│   ├── smoke.spec.ts
│   ├── work-items.spec.ts
│   ├── tenant-data.spec.ts
│   └── local-smoke.spec.ts
│
├── playwright.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Test Coverage

### 1. API Authentication and Security

- Reject unauthenticated requests.
- Reject invalid API keys.
- Validate Owner and Member authentication.
- Verify authenticated project access.

### 2. Work-item API Testing

- List work items.
- Create work items.
- Retrieve work items by ID.
- Update work-item priority.
- Reject invalid project requests.

### 3. Resource Isolation

- Verify authorized project access.
- Reject access to random project IDs.
- Reject retrieval of random work-item IDs.
- Reject updates to random work-item IDs.
- Verify returned work items belong to the requested project.

### 4. Role-Based Access Control

- Validate Owner and Contributor authentication.
- Verify effective project permissions.
- Verify Owner project-management permissions.
- Verify Contributor restrictions.
- Validate permission-grant access.
- Test project update authorization.
- Inspect project membership and role information.

### 5. Cross-Workspace Security

- Verify Member access to the authorized Workspace A project.
- Reject Member access to the private Workspace B project.
- Verify Guest access to the authorized Workspace B project.
- Reject Guest access to the private Workspace A project.
- Reject cross-workspace work-item retrieval.
- Reject cross-workspace work-item modifications.

These tests validate authorization behavior for the configured accounts and resources. They do not establish exhaustive protection against every possible IDOR vulnerability.

## Test Execution Results

**Latest local API regression:**

| Metric | Result |
|---|---:|
| Total tests | 36 |
| Passed | 36 |
| Failed | 0 |
| Execution time | Approximately 1.1 minutes |

TypeScript validation also completed without errors.

## Installation

Clone the repository:

```bash
git clone https://github.com/Rahul183269/plane-multitenant-qa.git
cd plane-multitenant-qa
npm install
```

## Environment Configuration

Create a local `.env` file:

```env
BASE_URL=https://app.plane.so

PLANE_API_BASE_URL=https://api.plane.so

PLANE_WORKSPACE_SLUG=YOUR_WORKSPACE_A_SLUG
PLANE_PROJECT_ID=YOUR_WORKSPACE_A_PROJECT_ID

PLANE_B_WORKSPACE_SLUG=YOUR_WORKSPACE_B_SLUG
PLANE_B_PROJECT_ID=YOUR_WORKSPACE_B_PROJECT_ID

PLANE_API_KEY=YOUR_WORKSPACE_A_OWNER_TOKEN
PLANE_MEMBER_API_KEY=YOUR_WORKSPACE_A_MEMBER_TOKEN

PLANE_B_OWNER_API_KEY=YOUR_WORKSPACE_B_OWNER_TOKEN
PLANE_GUEST_API_KEY=YOUR_WORKSPACE_B_GUEST_TOKEN
```

Never commit `.env`, API keys, or browser authentication state.

## Running Tests

TypeScript validation:

```bash
npx tsc --noEmit
```

Full API regression:

```bash
npx playwright test --project=api
```

Cross-workspace security tests:

```bash
npx playwright test tests/cross-workspace-security.spec.ts --project=api
```

Browser tests:

```bash
npx playwright test --project=msedge
```

HTML report:

```bash
npx playwright show-report reports/html
```

## CI/CD Integration

GitHub Actions executes the API regression workflow on:

- Push to `main`.
- Pull requests targeting `main`.
- Manual workflow dispatch.

Required GitHub repository secrets:

- `PLANE_API_KEY`
- `PLANE_MEMBER_API_KEY`
- `PLANE_B_OWNER_API_KEY`
- `PLANE_GUEST_API_KEY`

The workflow validates TypeScript, runs API tests, and uploads the HTML report.

## Testing Limitations

- Validation uses two real workspaces and three accounts.
- Cross-workspace authorization is tested for the configured projects and accounts.
- Random resource ID checks do not constitute exhaustive IDOR testing.
- Member-management permission checks do not exercise every invitation, removal, or role-change endpoint.
- Database-level validation has not been implemented.
- Additional Guest and Admin scenarios could expand the permission matrix.

## Future Improvements

- Expand cross-workspace IDOR coverage.
- Add additional role and permission combinations.
- Add PostgreSQL database validation.
- Expand UI/API hybrid testing.
- Add security test data management.
- Improve test reporting and execution metrics.

## GitHub Repository

https://github.com/Rahul183269/plane-multitenant-qa

**Portfolio Project:** SaaS QA Automation using Playwright, TypeScript, REST API Testing, RBAC, and GitHub Actions.
