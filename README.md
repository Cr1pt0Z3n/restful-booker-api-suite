# Restful Booker API Test Suite

[![Tests](https://github.com/Cr1pt0Z3n/restful-booker-api-suite/actions/workflows/tests.yml/badge.svg)](https://github.com/Cr1pt0Z3n/restful-booker-api-suite/actions/workflows/tests.yml)

API test suite for the Restful Booker public API (`restful-booker.herokuapp.com`), written in TypeScript with Vitest and Axios.

## What this project is

This project is an automated API testing suite covering contract and behavioural validation of a public REST API. It is built as a portfolio project to demonstrate TypeScript-based API test design, environment-driven configuration, and assertions against live HTTP responses.

## Tech stack

- TypeScript — installed as a development dependency
- Vitest — test runner and assertion library, installed as a development dependency
- Axios — HTTP client, installed as a dependency
- Node.js — runtime used to execute the test suite
- dotenv — loads environment variables from `.env`, installed as a dependency
- `@types/node` — Node.js type definitions, installed as a development dependency

Node.js is a runtime requirement and is not installed by the npm manifest.

## Project structure

```text
.
├── .env.example              # Environment-variable template
├── .gitignore                # Local environment and generated-file exclusions
├── client/
│   └── apiClient.ts          # Axios instance and HTTP method wrappers
├── config/
│   └── index.ts              # Environment loading and fail-fast configuration
├── tests/
│   └── health.spec.ts        # Live health and booking-list smoke tests
├── package.json              # npm scripts and direct dependencies
├── package-lock.json         # Locked dependency tree
└── tsconfig.json             # TypeScript compiler configuration
```

The ignored local `.env` file is created from `.env.example` during setup.

## Getting started

Clone the repository, install dependencies, create the local environment file, and run the suite:

```bash
git clone https://github.com/Cr1pt0Z3n/restful-booker-api-suite.git
cd restful-booker-api-suite
npm install
cp .env.example .env
npm test
```

The local `.env` file must define:

```dotenv
API_BASE_URL=https://restful-booker.herokuapp.com
USERNAME=admin
PASSWORD=password123
```

`API_BASE_URL` is the base URL used by the Axios client. `USERNAME` and `PASSWORD` are exposed through the shared configuration object for credential-dependent tests.

Configuration is loaded from the process environment or `.env` by `dotenv/config`. The configuration module throws at startup if `API_BASE_URL` is missing or blank. It also throws before tests run if `USERNAME` or `PASSWORD` is missing or blank.

## Test coverage

| Method | Path | Assertions |
| --- | --- | --- |
| GET | `/ping` | Response status is `201`; response body is exactly `"Created"` |
| GET | `/booking` | Response status is `200`; body is a non-empty array; each item has exactly `bookingid`; each `bookingid` is a number |
| POST | `/booking` | Response status is `200`; response has numeric `bookingid` and exact booking payload; booking object matches the full payload |
| GET | `/booking/{id}` | Response status is `200`; full booking payload round-trips with exact values |
| PATCH | `/booking/{id}` | Authenticated partial update returns `200`; changed fields update and untouched fields remain unchanged |
| PUT | `/booking/{id}` | Authenticated full replacement returns `200`; complete replacement matches exact values |
| DELETE | `/booking/{id}` | Authenticated delete returns live status `201`; subsequent GET returns `404` |
| PATCH | `/booking/{id}` | Without auth returns live status `403`; invalid token returns live status `403` |
| GET | `/booking/999999999` | Nonexistent numeric id returns `404` |
| GET | `/booking/abc` | Non-numeric id returns live status `404` |
| GET | `/booking` | Every list item validates against `bookingIdSchema` |
| POST | `/booking` | Response top-level keys are exactly `bookingid` and `booking`; booking object validates against `bookingSchema` |
| GET | `/booking/{id}` | Created booking validates against `bookingSchema` |
| POST | `/auth` | Used by mutation and cleanup helpers to obtain a token for authenticated requests |

The tests currently use the live public API. They do not mock HTTP responses.

## Design decisions

### Environment-based fail-fast configuration

The suite reads required values from the environment instead of hardcoding the API URL or credentials in tests. This keeps the test target and credentials outside source code and allows the same test code to use a different configured API base URL.

The configuration module validates required values during module initialization. A missing or blank value stops startup immediately with a specific error rather than allowing a test to fail later with an unclear HTTP or configuration error.

### `API_BASE_URL` instead of `BASE_URL`

The environment variable is named `API_BASE_URL` because Vitest/Vite shadows `process.env.BASE_URL` in the test environment. Using `BASE_URL` can therefore produce a value unrelated to the intended API configuration. `API_BASE_URL` avoids that collision and is read directly by the configuration module.

### `/ping` 201-versus-200 behaviour

The official documentation labels `/ping` as `"Success 200"`, but the documented example and the live endpoint return HTTP `201` with the body `"Created"`. The test follows the observed live behaviour and asserts status `201` with body `"Created"` rather than the documented `200` label.

### 418 responses from the live API

The Restful Booker API returns HTTP `418` when requests arrive with Axios's default `User-Agent` and `Accept` headers. A dedicated diagnostic confirmed that this behaviour is stable across repeated runs and that curl-like headers yield HTTP `200`. The API does not document this header-dependent behaviour.

The curl-like `User-Agent: curl/8.5.0` and `Accept: */*` headers are therefore applied as client-level defaults in `client/apiClient.ts`, so all requests through the shared Axios instance inherit them.

### Schema validation complements field assertions

JSON Schema validation checks the contract shape, property types, required fields, and date format. Field-by-field assertions remain necessary because they verify specific business values, exact round-trip values, and expected changes. Schema validation and field assertions therefore address different parts of the test.

## Running in CI

The `test:ci` script runs the suite once without watch mode:

```bash
npm run test:ci
```

It executes `vitest run`, so it exits after the test run instead of remaining in Vitest watch mode.
