# Plane SaaS QA Automation Framework

![Playwright](https://img.shields.io/badge/Playwright-1.66-45ba4b)
![TypeScript](https://img.shields.io/badge/TypeScript-7.0-blue)
![API Testing](https://img.shields.io/badge/API-REST-orange)
![CI](https://img.shields.io/badge/CI-GitHub%20Actions-success)

A SaaS QA automation framework built using Playwright and TypeScript to test [Plane](https://plane.so), a project management SaaS application.

The framework focuses on API authentication, work-item CRUD operations, resource access validation, role-based access control (RBAC), negative authorization testing, and automated CI execution.

## Project Objectives

- Automate REST API testing using Playwright.
- Validate authenticated and unauthenticated API access.
- Verify work-item creation, retrieval, listing, and updates.
- Validate Owner and Contributor permission differences.
- Test unauthorized operations and invalid resource access.
- Verify project membership and effective permissions.
- Integrate automated tests with GitHub Actions.
- Generate Playwright HTML test reports.

## Technology Stack

| Technology | Purpose |
|---|---|
| Playwright | API and browser automation |
| TypeScript | Programming language |
| REST API | Backend testing |
| Plane | Application under test |
| Node.js | Runtime |
| Git and GitHub | Version control |
| GitHub Actions | CI automation |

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
├── db/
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

**Note:** Browser authentication state is stored locally and must not be committed to the repository.

## Test Coverage

### 1. API Authentication and Security

- Reject requests without authentication.
- Reject invalid API keys.
- Authenticate using valid Owner and Member API keys.
- Verify authorized project access.
- Validate unauthorized API requests.

### 2. Work-item API Testing

- List project work items.
- Create work items through REST API.
- Retrieve work items by ID.
- Update work-item priority.
- Reject work-item creation with an invalid project ID.

### 3. Resource Access Validation

- Verify authorized project access.
- Reject access to random project IDs.
- Reject retrieval of random work-item IDs.
- Reject updates to random work-item IDs.
- Verify returned work items belong to the requested project.

### 4. Role-Based Access Control (RBAC)

Tests use two real Plane accounts:

| Account | Project relation |
|---|---|
| Owner | Admin |
| Member | Contributor |

Coverage includes:

- Validate Owner and Member authentication.
- Verify both accounts can access the authorized project.
- Verify Member work-item creation.
- Validate Owner project-management permissions.
- Verify Contributor restrictions on project-management permissions.
- Verify Member cannot access project permission grants.
- Verify Member cannot update project settings.
- Validate project membership and effective permissions.
- Verify Owner permission grants for project-member management.

### 5. Negative Authorization Testing

- Reject unauthorized permission-grant requests.
- Reject restricted Member operations.
- Verify expected HTTP 403 responses for forbidden operations.
- Verify invalid resource requests return expected HTTP 404 responses.

## Test Execution

### Prerequisites

- Node.js
- npm
- Git
- Microsoft Edge
- Plane account
- Plane API personal access tokens for Owner and Member accounts

### Installation

Clone the repository:

```bash
git clone https://github.com/Rahul183269/plane-multitenant-qa.git
```

Navigate into the project:

```bash
cd plane-multitenant-qa
```

Install dependencies:

```bash
npm install
```

### Environment Configuration

Create a `.env` file in the project root:

```env
BASE_URL=https://app.plane.so/qa-automation-lab/projects/dd6c761b-8a7b-4100-a7c5-d90939320dc4/overview/

PLANE_API_BASE_URL=https://api.plane.so
PLANE_WORKSPACE_SLUG=qa-automation-lab
PLANE_PROJECT_ID=dd6c761b-8a7b-4100-a7c5-d90939320dc4

PLANE_API_KEY=YOUR_OWNER_API_KEY
PLANE_MEMBER_API_KEY=YOUR_MEMBER_API_KEY
```

Use separate API keys for the Owner and Member accounts.

**Security:** Never commit `.env`, API tokens, or browser authentication files to GitHub.

### TypeScript Validation

```bash
npx tsc --noEmit
```

### Run API Tests

```bash
npx playwright test --project=api
```

### Run Browser Tests

```bash
npx playwright test --project=msedge
```

### Run Individual API Test Suites

```bash
npx playwright test tests/api-security.spec.ts --project=api

npx playwright test tests/work-items-api.spec.ts --project=api

npx playwright test tests/tenancy-isolation.spec.ts --project=api

npx playwright test tests/rbac-permissions.spec.ts --project=api

npx playwright test tests/rbac-negative.spec.ts --project=api

npx playwright test tests/project-membership-lookup.spec.ts --project=api

npx playwright test tests/member-management-rbac.spec.ts --project=api
```

### Generate HTML Report

```bash
npx playwright show-report reports/html
```

## CI/CD Integration

GitHub Actions automatically executes the API regression suite on:

- Push to `main`.
- Pull requests targeting `main`.
- Manual workflow dispatch.

### Pipeline stages

1. Check out the repository.
2. Set up Node.js.
3. Install dependencies.
4. Validate TypeScript.
5. Execute the Playwright API test suite.
6. Upload the HTML test report.

### GitHub Actions Secrets

Configure these repository secrets:

- `PLANE_API_KEY`
- `PLANE_MEMBER_API_KEY`

API keys are passed through GitHub Actions secrets and are not stored directly in the workflow file.

## Latest Test Execution

**API regression suite — Local execution**

| Test suite | Passed |
|---|---:|
| API Security | 4 |
| Work-item API | 5 |
| Resource Isolation | 5 |
| Owner/Member RBAC | 5 |
| Negative RBAC | 6 |
| Project Membership Lookup | 1 |
| Member Management Permissions | 2 |
| **Total** | **28/28** |

<badge color="success">28/28 passed</badge>

**GitHub Actions CI:** 28 tests passed successfully.

The latest CI run completed the API test suite in approximately 9.7 seconds.

TypeScript validation also passed locally.

## Important Testing Limitations

- The current implementation uses two real accounts within one Plane workspace and the same project.
- RBAC validation demonstrates differences between Owner and Contributor permissions within that project.
- Resource isolation tests validate invalid project and work-item IDs. They do not establish cross-tenant IDOR protection.
- A genuine cross-workspace or cross-tenant isolation test has not yet been implemented.
- The project-member management tests validate permission grants; actual invite, removal, and role-change operations have not yet been exercised.
- Database-level validation has not yet been implemented.
- Admin/Member/Guest behavior across multiple independent tenants remains future work.

## Future Improvements

- Create multiple independent tenant workspaces.
- Implement genuine cross-tenant IDOR tests.
- Expand RBAC coverage to Admin, Member, and Guest scenarios.
- Test actual project-member invitation, removal, and role-change operations.
- Add PostgreSQL database validation.
- Expand UI and API hybrid testing.
- Improve test reporting and execution metrics.

## GitHub Repository

https://github.com/Rahul183269/plane-multitenant-qa

## Author

QA Automation Engineering Portfolio Project

**Built with Playwright + TypeScript + REST API + GitHub Actions**
