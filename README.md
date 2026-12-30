# Express.js + PostgreSQL Notes API

A ready-to-run REST API for creating, reading, updating, searching, and deleting notes. It uses Express 5, PostgreSQL (`pg`), Zod request validation, and `dotenv` for configuration.

## Requirements

- Node.js 22 or newer
- npm
- PostgreSQL 14+ (or Docker with Docker Compose)

## Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

The PostgreSQL connection string is read from **`DATABASE_URL` in `.env`**. It is not hardcoded in the application.

Example for running the API directly on your machine:

```env
DATABASE_URL=postgresql://notes_user:notes_password@localhost:5432/notes_db
```

The supplied `.env.example` uses the Docker Compose hostname `db`. When running Node directly on your host, change `db` to `localhost` as shown above.

## Run with Docker Compose

The Compose file starts both PostgreSQL and the API. The API waits for PostgreSQL's health check, then creates the `notes` table and indexes automatically.

```bash
cp .env.example .env
docker compose up --build -d
```

With Podman and a Compose provider installed, the equivalent command is:

```bash
podman compose up --build -d
```

Check the API:

```bash
curl http://localhost:3000/health
```

View logs:

```bash
docker compose logs -f api
```

Stop the services (the named PostgreSQL volume is retained):

```bash
docker compose down
```

To delete the database volume as well:

```bash
docker compose down -v
```

## Run locally (without a container for the API)

Start PostgreSQL. For example, start only the database from the included Compose file:

```bash
cp .env.example .env
# Change DATABASE_URL host from "db" to "localhost" in .env
docker compose up -d db
```

Then install and start the API:

```bash
npm install
npm run dev
```

For a normal start:

```bash
npm start
```

The `notes` table and indexes are created automatically at startup. No manual SQL setup is needed. The SQL is also available in `db/schema.sql`.

## API

Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | API and database health check |
| `GET` | `/api/notes` | List notes (pagination and search) |
| `GET` | `/api/notes/:id` | Get one note |
| `POST` | `/api/notes` | Create a note |
| `PATCH` | `/api/notes/:id` | Partially update a note |
| `DELETE` | `/api/notes/:id` | Delete a note |

### Create a note

```bash
curl -X POST http://localhost:3000/api/notes \
  -H 'Content-Type: application/json' \
  -d '{"title":"My first note","content":"Remember to test the API."}'
```

`title` is required (1–200 characters). `content` is optional and defaults to an empty string (maximum 50,000 characters).

### List notes

```bash
curl 'http://localhost:3000/api/notes?limit=20&offset=0'
```

Search title and content (case-insensitive):

```bash
curl 'http://localhost:3000/api/notes?search=shopping&limit=10&offset=0'
```

`limit` defaults to `20` and must be between `1` and `100`. `offset` defaults to `0`.

The response includes `data` and `pagination` fields, including the total number of matching notes and whether another page exists.

### Get a note

```bash
curl http://localhost:3000/api/notes/1
```

### Update a note

Send one or both editable fields:

```bash
curl -X PATCH http://localhost:3000/api/notes/1 \
  -H 'Content-Type: application/json' \
  -d '{"title":"Updated title"}'
```

### Delete a note

```bash
curl -X DELETE http://localhost:3000/api/notes/1
```

A successful delete returns HTTP `204` with an empty body.

## Response format

A successful single-note response has this shape:

```json
{
  "data": {
    "id": "1",
    "title": "My first note",
    "content": "Remember to test the API.",
    "created_at": "2026-12-30T07:30:00.000Z",
    "updated_at": "2026-12-30T07:30:00.000Z"
  }
}
```

PostgreSQL `BIGINT` IDs are returned as strings by `pg` to avoid JavaScript integer precision loss.

Errors use a consistent structure:

```json
{
  "error": {
    "code": "NOTE_NOT_FOUND",
    "message": "Note with ID 1 was not found"
  }
}
```

## Tests

```bash
npm test
```

The tests cover request validation and query defaults. They do not require a running PostgreSQL instance.

## Environment variables

| Variable | Required | Default | Purpose |
|---|---:|---|---|
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `PORT` | No | `3000` | HTTP port |
| `NODE_ENV` | No | `development` | Runtime environment |
| `PG_POOL_MAX` | No | `10` | Maximum PostgreSQL pool connections |
| `CORS_ORIGIN` | No | `*` | `*` or comma-separated allowed origins |
| `POSTGRES_USER` | For Compose | `notes_user` | PostgreSQL container user |
| `POSTGRES_PASSWORD` | For Compose | `notes_password` | PostgreSQL container password |
| `POSTGRES_DB` | For Compose | `notes_db` | PostgreSQL container database |

This starter does not include user authentication or authorization; add those before exposing private notes to untrusted clients. Change the sample PostgreSQL credentials before exposing the service beyond local development, and restrict `CORS_ORIGIN` to trusted origins for production deployments.
