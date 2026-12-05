# Presight Frontend Exercise

Build a small full-stack user directory application. The goal is to evaluate how you design a searchable, filterable, paginated UI backed by persisted data and clear API boundaries.

The application should include:

- A React client.
- A Node.js API server.
- A SQLite database used as the source of truth for user data.
- Docker configuration for running the application locally.

## Scenario

Users need to browse a large directory of people, search by name, and narrow results by nationality and hobbies. The filter sidebar should help users discover useful filters based on the result set they are currently viewing.

## Requirements

### Data Model

Seed a SQLite database with enough records to make pagination, infinite scroll, search, and filter counts meaningful.

Each user should have:

- `avatar`
- `first_name`
- `last_name`
- `age`
- `nationality`
- `hobbies`, from 0 to 10 hobbies per user

Choose a data model that supports the required behavior.

SQLite must be the persisted source of user data.

### API

Expose an API that supports:

- Paginated user results.
- Text filtering from user input across `first_name` and `last_name`.
- Filtering by one or more nationalities.
- Filtering by one or more hobbies.
- Sorting by `first_name`, `last_name`, `age`, and `nationality`.
- Pagination metadata so the client can determine whether more results are available.
- Top 20 hobbies for the active text filter and filter state, including `{ value, count }`.
- Top 20 nationalities for the active text filter and filter state, including `{ value, count }`.

The top 20 values and counts must reflect the currently applied text filter and selected filters, not the global dataset.

Filter semantics:

- Multiple selected hobbies should match users who have all selected hobbies.
- Multiple selected nationalities should match users from any selected nationality.
- Text, hobby, and nationality filters should apply together.

Sorting semantics:

- Sorted results must be deterministic. Use `id` as a final tie-breaker when values are equal.
- Pagination must respect the active sort without duplicate or missing users.

### Client

Build a React interface that includes:

- A text filter input for `first_name` and `last_name`.
- A virtualized, infinitely scrolling list of user cards.
- A sidebar containing the top 20 hobbies and top 20 nationalities for the current result set, including counts.
- Controls for applying and removing hobby and nationality filters.
- Controls for choosing sort field and sort direction.
- Loading, empty, and error states.
- A responsive layout that remains usable on desktop and mobile.

User cards should follow this structure:

```text
|----------------------------------|
| avatar      first_name+last_name |
|             nationality      age |
|                                  |
|             (2 hobbies) (+n)     |
|----------------------------------|
```

Show up to 2 hobbies on the card. If the user has more hobbies, display the remaining count as `+n`.

Use a virtual scroll implementation for the list.

When the text filter or selected filters change, the client must refresh both:

- The paginated user list.
- The top 20 hobbies and nationalities in the sidebar.

The text filter value, selected hobbies, selected nationalities, sort field, and sort direction must be reflected in the URL query string. Reloading or sharing the URL should restore the same view state.

## Implementation Notes

- Keep the database setup easy to run locally.
- Include seed logic or a documented command that creates the SQLite database.
- Include a `Dockerfile` and `docker-compose.yml` that can run the application locally.

## Evaluation Focus

We will pay particular attention to:

- Correct data persistence and API behavior.
- Correct filtering, sorting, pagination, and top 20 counts.
- Smooth infinite scrolling with virtualization.
- URL-synced state.
- Clear loading, empty, and error states.
- Easy local and Docker-based setup.

## Deliverables

Please provide:

- Source code for the React client and Node.js server.
- A `Dockerfile` and `docker-compose.yml`.
- Instructions for setup, database seeding, and running locally.
- Instructions for running with Docker Compose.

## Implementation

The repository uses TypeScript throughout, React 19 with Vite and Tailwind CSS v4 in `client`, and Express 5 with `better-sqlite3` in `server`. The database is a local SQLite file and is the source of truth. The seed data is deterministic synthetic data, so the same 1,000 people are produced on every seed.

Users' synthetic dates of birth are stored in SQLite; the API calculates their ages using the current UTC date. A February 29 birthday is treated as February 28 in non-leap years. Generated birth dates preserve the seeded ages on the day of seeding, so they can differ if reseeded on a different UTC date.

### Prerequisites

- Node.js 22 LTS or newer
- npm 10 or newer
- Docker Desktop for the Compose workflow

No separate SQLite server is required. SQLite is embedded in the API process.

### Local development

Install dependencies from the repository root:

```bash
npm install
```

Create or reset the local database:

```bash
npm run seed
```

If the database was created with the older age-based schema, first delete the SQLite database and its sidecar files in `server/data/` (or the configured `DATA_DIR`). Seeding resets data but does not change an existing schema.

Run the API and client together:

```bash
npm run dev
```

The client is available at `http://localhost:5173` and the API at `http://localhost:3001`. The client Vite server proxies `/api` requests to the API.

The API allows the Vite client origin by default. Set `CLIENT_ORIGIN` when hosting the client at another origin.

Useful checks:

```bash
npm run typecheck
npm run build
```

### API

`GET /api/users` returns paginated users. Query parameters are `search`, repeated `nationality` values, repeated `hobby` values, `sort`, `direction`, `page`, and `limit`.

```text
/api/users?search=Amara&nationality=Indian&hobby=Yoga&sort=age&direction=desc&page=1&limit=24
```

Multiple nationalities use OR semantics. Multiple hobbies use AND semantics. Search and both filter groups apply together. Results are ordered with `id` as a final ascending tie-breaker.

`GET /api/filters/hobbies` and `GET /api/filters/nationalities` accept the same active filter parameters and return up to 20 `{ "value": string, "count": number }` values. Counts are calculated from the active filtered result set.

`GET /api/health` returns `{ "status": "ok" }`.

### Docker Compose

Build and start both services:

```bash
docker compose up --build
```

Open `http://localhost:8080`. Nginx serves the built client and proxies `/api` to the server container. The server is also available on `http://localhost:3001` for API inspection. SQLite data is stored in the named `directory-data` volume and survives container restarts.

To stop the services:

```bash
docker compose down
```

To remove the persisted database as well, use `docker compose down -v`.
This is also required before starting Compose with an older age-based database.
