
# Plane SaaS QA Automation Framework

![Playwright](https://img.shields.io/badge/Playwright-1.66-45ba4b)
![TypeScript](https://img.shields.io/badge/TypeScript-7.0-blue)
![API Testing](https://img.shields.io/badge/API-REST-orange)
![CI](https://img.shields.io/badge/CI-GitHub%20Actions-success)

A SaaS QA automation framework built using Playwright and TypeScript to test Plane, a project management SaaS application.

The framework focuses on API authentication, work-item CRUD operations, resource access validation, negative testing, and automated CI execution.

## Project Objectives

- Automate REST API testing using Playwright.
- Validate authenticated and unauthenticated API access.
- Verify work-item creation, retrieval, listing, and updates.
- Test invalid resource access and authorization failures.
- Integrate automated tests with GitHub Actions.
- Generate HTML test reports.

## Technology Stack

| Technology | Purpose |
|---|---|
| Playwright | Test automation |
| TypeScript | Programming language |
| REST API | Backend testing |
| Plane | Application under test |
| GitHub | Source control |
| GitHub Actions | CI/CD |
| Node.js | Runtime |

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

- Reject requests without authentication.
- Reject invalid API keys.
- Authenticate using a valid API key.
- Retrieve the authorized Plane project.

### 2. Work-item API Testing

- List project work items.
- Create work items through REST API.
- Retrieve work items by ID.
- Update work-item priority.
- Reject requests involving invalid project IDs.

### 3. Resource Isolation Testing

- Verify authorized project access.
- Reject access to random project IDs.
- Reject retrieval of random work-item IDs.
- Reject updates to random work-item IDs.
- Verify returned work items belong to the requested project.

### 4. API Access Control Testing

- Reject unauthenticated account access.
- Reject invalid credential requests.
- Prevent unauthenticated work-item creation.
- Prevent invalid-token work-item creation.
- Verify authenticated project access.

## Test Execution

### Prerequisites

- Node.js
- npm
- Git
- Microsoft Edge
- Plane account
- Plane Personal Access Token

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

Create a `.env` file:

```env
BASE_URL=https://app.plane.so/qa-automation-lab/projects/dd6c761b-8a7b-4100-a7c5-d90939320dc4/overview/

PLANE_API_BASE_URL=https://api.plane.so
PLANE_WORKSPACE_SLUG=qa-automation-lab
PLANE_PROJECT_ID=dd6c761b-8a7b-4100-a7c5-d90939320dc4
PLANE_API_KEY=YOUR_PERSONAL_ACCESS_TOKEN
```

Never commit `.env` or browser authentication files.

### Run TypeScript Validation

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

### Run Individual Test Suites

```bash
npx playwright test tests/api-security.spec.ts --project=api

npx playwright test tests/work-items-api.spec.ts --project=api

npx playwright test tests/tenancy-isolation.spec.ts --project=api

npx playwright test tests/rbac-permissions.spec.ts --project=api
```

### Generate HTML Report

```bash
npx playwright show-report reports/html
```

## CI/CD Integration

GitHub Actions executes the API test suite automatically on:

- Push to main.
- Pull requests targeting main.
- Manual workflow dispatch.

The pipeline:

1. Checks out the repository.
2. Installs Node.js and npm dependencies.
3. Validates TypeScript.
4. Runs the API test suites.
5. Uploads the Playwright HTML report.

Configure the GitHub repository secret:

`PLANE_API_KEY`

The API token must never be stored directly in the workflow file.

## Latest Test Execution

**Local API regression execution:**

| Test suite | Passed |
|---|---:|
| API Authentication | 4 |
| Work-item API | 5 |
| Resource Isolation | 5 |
| API Access Control | 5 |
| Total | **19/19** |

Execution time: 29.5 seconds.

## Important Testing Limitations

This implementation currently uses one real Plane account and one workspace.

The resource isolation tests validate invalid resource IDs and project ownership, but do not establish cross-tenant IDOR protection.

The access-control suite validates authentication behavior, not a genuine Admin/Member/Guest role matrix.

Database validation has not yet been implemented.

These are identified areas for future expansion.

## Future Improvements

- Add multiple real tenant accounts.
- Implement cross-tenant IDOR testing.
- Implement Admin, Member, and Guest permission matrices.
- Add database-level validation using PostgreSQL.
- Expand UI and API hybrid testing.
- Add richer test reporting and execution metrics.

## GitHub Repository

https://github.com/Rahul183269/plane-multitenant-qa

## Author

QA Automation Engineering Portfolio Project

**Built with Playwright + TypeScript**
