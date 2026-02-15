# Incident Tracker Mini App

Full-stack app to create, browse, and manage production incidents. Backend: Express.js. Frontend: Next.js.

## Setup & Run

### Backend

```bash
cd backend
npm install
# Create DB and tables (uses SQLite, file: prisma/dev.db)
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Ensure the backend is running on port 4000.

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/incidents` | Create incident (body: title, service, severity, status, owner?, summary?) |
| GET    | `/api/incidents` | List with pagination, search, filter, sort. Query: `page`, `limit`, `search`, `service`, `severity`, `status`, `sortBy`, `sortOrder` |
| GET    | `/api/incidents/:id` | Get one incident |
| PATCH  | `/api/incidents/:id` | Update incident (partial body) |

Validation: title/service required; severity in SEV1–SEV4; status in OPEN, MITIGATED, RESOLVED.

## Design Decisions & Tradeoffs

- **SQLite + Prisma**: No separate DB server; easy setup and portable. Indexes on service, severity, status, createdAt for list queries.
- **Server-side pagination/filter/sort**: All list logic in the API to keep payloads small and support large datasets.
- **Debounced search**: 350ms delay on the frontend to avoid excessive requests while typing.
- **Express-validator**: Request validation with clear error messages; parameterized queries via Prisma (ORM safety).

## Improvements With More Time

- Auth (e.g. JWT) and scope incidents by team/user.
- Real-time updates (WebSockets or SSE) when status changes.
- Rate limiting and request logging on the API.
