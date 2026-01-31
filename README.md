# TechQuarter Workflow Service

A booking workflow service built with Spring Boot and a React frontend deployed on AWS ECS Fargate.

## Goals and Approach

The service exposes a REST API for:
- Employee registration
- Booking search (e.g., flights/hotels)
- Booking creation / Hotel appointment creation
- Paginated retrieval of employees and bookings

Key design choices:
- Clear separation of concerns - 3 layered architecture (MVC): Controller (HTTP), Service (business logic), Repository (data access).
- Strong validation at the edge (Jakarta Bean Validation) and typed responses for a consistent contract.
- Global exception handling for uniform error responses.
- Infrastructure-friendly: runs locally with H2 for tests, Postgres in production; Flyway migrations; Dockerized frontend with Nginx reverse-proxy for same-origin API access.

## Architecture

- Spring Boot application exposing REST endpoints under `/api/v1/workflow`.
- Data access via Spring Data JPA.
- DTOs used for input/output boundaries to keep domain entities focused.
- Use of projections for read paths where lightweight DTOs make responses efficient.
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

## Validation and Time Handling

- Input validation with Bean Validation (@NotNull, @NotBlank, @Positive, etc.).
- Future dates validated using timezone-aware types.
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

## Testing Strategy

- Integration tests spin up the application context with H2 (test profile) and verify the full service flow:
  - Employee registration (ID generation, validation).
  - Booking creation with future date handling and confirmation code.
  - Pagination and search behavior returning paged datasets.
- Tests assert status, invariants, and ensure queries behave when datasets are empty.

## Deployment Notes

- Containerized frontend with Nginx acts as a reverse proxy for API calls, preserving same-origin semantics.
- Backend deployed to AWS ECS Fargate (load-balanced service).
- Ensure secret protection using AWS Secrets Manager.



