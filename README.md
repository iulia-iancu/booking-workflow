# TechQuarter Workflow Service

A high-performance booking workflow service built with Spring Boot and a React frontend, designed to scale to 100+ TPS and deployed on AWS ECS.

## Goals and Approach

The service exposes a clean REST API for:
- Employee registration
- Booking search (e.g., flights/hotels)
- Booking creation
- Hotel appointment creation
- Paginated retrieval of employees and bookings

Key design choices:
- Clear separation of concerns: Controller (HTTP), Service (business logic), Repository (data access).
- Strong validation at the edge (Jakarta Bean Validation) and typed responses for a consistent contract.
- Pagination and search designed for production performance and predictable UX.
- Time handling with timezone-aware types at the API boundary to avoid ambiguity.
- Global exception handling for uniform error responses.
- Infrastructure-friendly: runs locally with H2 for tests, Postgres in production; Flyway migrations; Dockerized frontend with Nginx reverse-proxy for same-origin API access.

## Architecture

- Spring Boot application exposing REST endpoints under `/api/v1/workflow`.
- Data access via Spring Data JPA.
- DTOs used for input/output boundaries to keep domain entities focused.
- Projections for read paths where lightweight DTOs make responses efficient.
- Global exception handler to normalize error shapes.
- Frontend served by Nginx with `/api/` proxied to the backend (same-origin), eliminating browser CORS.

## API Design

Base path: `/api/v1/workflow`

Core endpoints:
- POST `/register-employee` — Register a new employee.
- POST `/search-booking-options` — Search options with criteria.
- POST `/create-booking` — Create a booking for an employee.
- POST `/create-hotel-appointment` — Specialized hotel appointment creation.
- GET `/employees?page&limit&search` — Paginated employees listing.
- GET `/bookings?page&limit&search` — Paginated bookings listing.
- GET `/health` — Liveness/health info.

Response patterns:
- Typed success responses for each endpoint (e.g., `EmployeeRegisterResponse`, `CreateBookingResponse`, `SearchResultsResponse<T>`).
- Paginated endpoints return `PagedResponse<T>` with:
  - success
  - rows
  - countPage (number of items in the page)
  - page, limit
  - totalPages
  - count (total elements)

Errors:
- A `GlobalExceptionHandler` centrally maps exceptions to `ErrorResponse` with fields:
  - success (false)
  - message
  - status (HTTP code)
  - path
  - timestamp
  - errors (detailed list when available)

## Validation and Time Handling

- Input validation with Bean Validation (@NotNull, @NotBlank, @Positive, etc.).
- Future dates validated using timezone-aware types at the API boundary to prevent misinterpretation.
- The API accepts OffsetDateTime/ISO-8601 timestamps (e.g., `2026-02-01T10:00:00Z`) and converts to UTC for persistence.
- Internal comparisons use `Instant` where appropriate to avoid timezone drift.

## Pagination and Search

- GET endpoints accept `page`, `limit`, `search`.
- Pagination implemented with `PageRequest` and returned via `PagedResponse<T>`.
- Search is optional; when provided, a pattern is created and used in LIKE expressions (or equivalent) to filter results.
- When `search` is blank/absent, the query returns all rows (paged).

## Error Handling

- Validation errors return 400 with a list of field or constraint messages.
- Type mismatches, malformed JSON, and missing params return consistent 400 responses.
- Data conflicts (e.g., uniqueness) return 409 with details.
- Unexpected failures return 500 with a non-leaky message and a timestamp.

## CORS and Proxying

- To avoid CORS entirely in the browser, the frontend Nginx proxies `/api/` to the backend on the same origin (scheme + host + port).
- The SPA fallback only applies to non-`/api/` routes so API calls are never served `index.html`.
- If cross-origin is required by deployment constraints, backend CORS can be enabled globally with a narrow allowlist.

## Running Locally

Backend:
- Java 21+ recommended; use Maven to run:
  - `mvn spring-boot:run`
- Debugging:
  - `mvn -Dspring-boot.run.jvmArguments="-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005" spring-boot:run`
  - Attach your IDE to `localhost:5005`.

Frontend:
- Build and serve with Nginx (Dockerfile provided), or run your React dev server pointing to `/api/...` on the same origin via proxy.

Database:
- Local/test profile uses in-memory H2.
- Production uses Postgres, with Flyway for schema migration.

## Testing Strategy

- Integration tests spin up the application context with H2 (test profile) and verify the full service flow:
  - Employee registration (ID generation, validation).
  - Booking creation with future date handling and confirmation code.
  - Pagination and search behavior returning paged datasets.
- Tests assert status, invariants, and ensure queries behave when datasets are empty.

## Observability and Ops

- Actuator endpoints enabled for health checks and basic insights.
- Logs include useful context for debugging queries and requests.
- Nginx configured to proxy `/api/` and gzip common types.

## Deployment Notes

- Containerized frontend with Nginx acts as a reverse proxy for API calls, preserving same-origin semantics.
- Backend can be deployed to AWS ECS (load-balanced service).
- Ensure environment variables configure:
  - Database connection (Postgres)
  - Flyway migrations
  - Cache or other infra concerns as needed
- When using a load balancer or CDN, forward `OPTIONS` and avoid rewriting `/api/` routes.

## Performance Considerations

- Read endpoints use projections for efficient payloads.
- Indexes on booking columns commonly used for filtering/sorting (e.g., employee+departure_date, resource_type, status).
- Pagination queries return lightweight summaries where applicable.
- Caching is enabled in read paths where beneficial.

## Example Requests

Register Employee:
