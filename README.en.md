> [!CAUTION]
> **tentative-error contains intentional defects and unauthenticated test routes. Never deploy or merge into main.**
> Bind to loopback and use synthetic data only. See the [evaluator guide (spoilers)](docs/settlement-benchmark.md).

# CampusHelper - Campus Mutual-Aid Platform

<div align="center">

[![CI](https://github.com/Hanerson/Campus-Helper/actions/workflows/ci.yml/badge.svg)](https://github.com/Hanerson/Campus-Helper/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.6-brightgreen)
![React](https://img.shields.io/badge/React-19-blue)
![Vite](https://img.shields.io/badge/Vite-8-purple)
![MySQL](https://img.shields.io/badge/MySQL-8.4-blue)
![Redis](https://img.shields.io/badge/Redis-7-red)

**A mutual-aid marketplace for Nanjing University students**

[简体中文](README.md) | English

</div>

---

## Contents

- [1. Overview](#1-overview)
- [2. Features](#2-features)
- [3. Tech stack](#3-tech-stack)
- [4. Architecture](#4-architecture)
- [5. Quick start](#5-quick-start)
- [6. Core rules](#6-core-rules)
- [7. API overview](#7-api-overview)
- [8. Project layout](#8-project-layout)
- [9. Configuration](#9-configuration)
- [10. Build, test and CI](#10-build-test-and-ci)
- [11. Documentation](#11-documentation)
- [12. Contributing](#12-contributing)
- [13. License](#13-license)

## 1. Overview

CampusHelper is a campus mutual-aid platform for Nanjing University students. Students post tasks — picking up parcels, buying something on the way, printing, study help, tech questions, finding teammates — and other students accept and complete them. Both sides rate each other, and points accumulate into a leaderboard.

The platform ships a task state machine, concurrency-safe acceptance, contact-info masking, notifications, a to-do list and an admin console.

## 2. Features

### Users

- Register and log in with student ID + password; a JWT is issued on login and passwords are stored with BCrypt
- View and update the profile; upload an avatar
- Two roles, user and admin; admin endpoints are guarded by `@RequireRole`

### Tasks

- Publish a task with up to 9 images (5 MB each); images live on local disk by default and can switch to OSS
- Browse the task hall by category, search by keyword, and see urgent-task markers
- Server-side pagination; the React list adds 300 ms debounced search, category filters and client-side sorting (newest / highest pay / nearest deadline)
- Publishers can edit or withdraw their tasks (`DELETE /task/publisher/delete/{id}` is the historical withdraw path); accepters can withdraw

### Mutual aid flow

- Acceptance uses a conditional update for optimistic locking, so one task cannot be accepted twice
- Explicit task state machine: published → accepted → awaiting confirmation → completed → rated, plus a cancelled branch
- The accepter marks completion; the publisher confirms it
- Two-way rating: publisher rates accepter and vice versa, 1–10 each

### To-do and notifications

- Four to-do categories: awaiting confirmation (publisher), in progress (accepter), awaiting rating (publisher), awaiting rating (accepter)
- Notifications on accept, withdraw, mark-completed, confirm and received rating
- Unread count, mark one read, mark all read

### Leaderboard

- Points ranking, completed-tasks ranking and a composite ranking
- Top 3 on the home page
- The composite score is a generated column: `score / 10.0 * 0.3 + tasks_completed`

### Admin console

- Platform summary (total tasks, completed tasks, active users, average rating)
- Task list filtered by completion status, with forced takedown
- A non-admin visiting `/admin` sees the front-end 403 panel; the API returns 403

### Data and security

- MySQL persistence, migrations managed by Flyway (`V6`–`V12`)
- Redis caches task lists, categories, search results, details and the leaderboard
- `contactInfo` in task details and lists is visible only to the publisher or the accepter
- Cancelled tasks are visible only to their publisher

## 3. Tech stack

### Backend

| Technology | Version | Notes |
|------|------|------|
| Java | 17 | Language |
| Spring Boot | 4.0.6 | Core framework |
| MyBatis | 4.0.1 starter | Annotation mappers |
| MySQL | 8.4 | Relational database (Docker image `mysql:8.4`) |
| Redis | 7 | Cache (Docker image `redis:7-alpine`) |
| Flyway | managed by Spring Boot | Schema migrations |
| JJWT | 0.9.1 | JWT issuing and parsing |
| Spring Security Crypto | managed by Spring Boot | BCrypt password hashing |
| Aliyun OSS SDK | 3.15.1 | Optional object storage |
| Lombok | managed by Spring Boot | Boilerplate reduction |

### Frontend

| Technology | Version | Notes |
|------|------|------|
| React | 19.2.5 | UI framework |
| Vite | 8.0 | Build tool |
| React Router | 6.22 | Routing |
| Tailwind CSS | 4.2.4 | Styling |
| Axios | 1.16 | HTTP client |
| Lucide React | 1.16 | Icons |
| ESLint | 10.2 | Linting |

## 4. Architecture

The design note is [`docs/architecture.md`](docs/architecture.md) (Chinese). It covers:

- The task state machine and its transition table
- How the conditional update and the unique index prevent duplicate acceptance
- Redis cache names, TTLs, post-commit eviction, warming and degradation
- Database indexes and the queries they serve; the `composite_score` generated column
- The JWT → interceptor → `@RequireRole` permission chain
- Post-commit async notifications and points-ledger idempotency

## 5. Quick start

### Requirements

- JDK 21+ (required by the TracePulse starter)
- Node.js 20.19+ or 22.12+ (required by Vite 8)
- Docker (for MySQL 8.4 and Redis 7)
- Maven 3.6+ (or the bundled `backend/mvnw`)

### 1️⃣ Start MySQL and Redis

From the repository root:

```bash
docker compose up -d
```

This starts MySQL (root password `123456`, database `campus_helper`) and Redis, and imports `campus_helper.sql` as the init script (50 sample tasks, users, ratings, points history). Wait for both health checks (about 30 seconds).

> Existing volumes are not re-seeded. To restore the latest seed data, run `docker compose down -v && docker compose up -d`; this deletes and recreates the MySQL volume (local sample data only).

### 2️⃣ Start the backend

`JwtProperties` requires `JWT_SECRET_KEY`, otherwise the application fails to start. From the repository root:

```bash
export JWT_SECRET_KEY="$(openssl rand -base64 32)"
mvn -q -f backend/pom.xml spring-boot:run
```

The backend listens on `http://localhost:8080` and Flyway applies migrations automatically. It connects to `localhost:3306` (`root` / `123456`) and `localhost:6379` by default; override with the environment variables in [Configuration](#9-configuration).

### 3️⃣ Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend listens on `http://localhost:5173` and calls `http://localhost:8080` through axios.

### 4️⃣ Log in

Open `http://localhost:5173` and sign in with a demo account.

### Demo accounts

Every seeded user has the password `nju123456`.

| Student ID | Role | Notes |
|------|------|------|
| `241250013` | User | Publisher of seed task 1; handy for acceptance and rating demos |
| `241250014` | User | A second ordinary account, for concurrency demos |
| `241250000` | Admin | Can open `/admin` |

`241250001`–`241250024` are ordinary users with the same password.

### 5️⃣ Exception tracing (TracePulse)

The backend is wired with the TracePulse starter (`io.tracepulse:tracepulse-spring-boot-starter:0.1.0-SNAPSHOT`), which reports exceptions thrown by synchronous Spring MVC controllers to a local workbench.

1. Start the TracePulse server in a separate terminal (JDK 21 required):

```powershell
java -jar D:\projects\TracePulse\tracepulse-server\target\tracepulse-server.jar
```

2. Start the backend, trigger a request that throws from an MVC controller, then open `http://127.0.0.1:17321` to inspect the issue and its events.

`application.yml` sets `tracepulse.project-id=campus-helper`; the report endpoint defaults to `http://127.0.0.1:17321`. To disable capture temporarily, set `tracepulse.enabled=false` and restart. The starter is not on Maven Central yet; the repository vendors it in a project-local Maven repository at `backend/vendor-repo` (including the Spring Boot 4 `ErrorController` compatibility fix, still compatible with Boot 3.5). `backend/pom.xml` resolves it from there, so CI needs no extra install step; see `backend/vendor-repo/README.md` to refresh it from TracePulse. The workbench stores its data in `~/.tracepulse/data`; it has no authentication and is not encrypted, so keep it local. See `docs/user-guide.md` in the TracePulse repository for details.

## 6. Core rules

### Task status codes

| Value | Status |
|----|------|
| 0 | Published (awaiting accepter) |
| 1 | Accepted |
| 2 | Awaiting confirmation |
| 3 | Completed |
| 4 | Rated |
| 5 | Cancelled |

### Points rules

Implemented in `backend/src/main/java/com/campushelper/domain/task/ScorePolicy.java`. `price` is the numeric part of the reward; non-numeric values such as “free” count as 0:

| Scenario | Points |
|------|------|
| Publisher confirms completion | Accepter gains `100 + floor(price * 3 / 10)`; +30 more for an urgent task |
| Publisher rates the accepter | Accepter gains `floor((price * 5 + urgent ? 30 : 0) * (rating - 5) * 0.1)`, negative when the rating is below 5 |
| Accepter rates the publisher | Publisher gains 30 when the rating is ≥ 7, otherwise 0 |

Ledger rows go into `points_ledger`; the unique key `(task_id, stu_id, reason)` keeps duplicate events from paying out twice.

## 7. API overview

Endpoints have no shared prefix (except notifications). Everything except login, registration and `/media/**` requires `Authorization: Bearer <token>`.

| Group | Method and path | Notes |
|------|-----------|------|
| Auth | `POST /user/login` / `POST /user/register` | Login / register |
| Profile | `GET /user/profile/me`, `PUT /user/profile/update`, `POST /user/profile/upload-avatar` | Profile |
| Task hall | `GET /task/accepter/list`, `/urgent`, `/category/{category}`, `/search` | List, urgent, category, search |
| Task detail | `GET /task/accepter/{id}` | Detail (masked per viewer) |
| Acceptance | `POST /task/accepter/accept-task/{id}`, `POST /task/accepter/withdraw/{id}` | Accept / withdraw |
| Publishing | `POST /task/publisher/publish`, `GET /task/publisher/my-tasks`, `PUT /task/publisher/update/{id}`, `DELETE /task/publisher/delete/{id}`, `POST /task/publisher/upload-images` | Publish and manage |
| Completion | `POST /task/completion/mark-completed/{id}`, `POST /task/completion/confirm/{id}`, `GET /task/completion/todo-list`, `GET /task/completion/login-reminders` | Mark / confirm / to-do |
| Rating | `POST /task/rating/rate-accepter/{id}`, `POST /task/rating/rate-publisher/{id}` | Two-way rating, body `{ "rating": 1-10, "comment": "..." }` |
| Notifications | `GET /api/notifications`, `GET /api/notifications/unread-count`, `PUT /api/notifications/{id}/read`, `PUT /api/notifications/read-all` | Notification centre |
| Leaderboard | `GET /leaderboard/list?type=score&limit=50` (`type` is `score`, `tasks` or `composite`), `GET /leaderboard/top3` | Leaderboards |
| Stats | `GET /stats/summary` | Platform stats |
| Admin | `GET /admin/stats`, `GET /admin/tasks`, `POST /admin/tasks/{id}/offline` | Admin only |

## 8. Project layout

```
CampusHelper/
├── .github/workflows/ci.yml       # CI: backend package + frontend lint/build
├── backend/
│   ├── src/main/java/com/campushelper/
│   │   ├── controller/            # REST controllers (including AdminController)
│   │   ├── service/               # Business services, cache warmers, event listeners
│   │   │   └── event/             # CacheEvictionListener / NotificationListener / PointsListener
│   │   ├── domain/task/           # State machine, ScorePolicy, domain events
│   │   ├── mapper/                # MyBatis annotation mappers
│   │   ├── interceptor/           # JWT and role interceptors
│   │   ├── config/                # Cache / Async / Web / Storage configuration
│   │   └── storage/               # Local and OSS file storage
│   ├── src/main/resources/
│   │   ├── db/migration/          # Flyway migrations V6–V12
│   │   └── application.yml
│   ├── src/test/java/             # Unit and integration tests
│   └── pom.xml
├── frontend/
│   ├── public/images/campus/      # Self-hosted campus photos
│   ├── src/
│   │   ├── pages/                 # Dashboard / TaskList / TaskDetail / Admin …
│   │   ├── components/            # Shared components
│   │   ├── hooks/                 # useApi / useDebouncedValue
│   │   └── services/api.js
│   └── vite.config.js
├── scripts/
│   ├── assets/fetch-campus-images.sh   # Campus image sources and download
│   └── seed/                           # Seed data generation
├── docs/
│   ├── architecture.md            # Architecture note
│   └── plans/                     # Implementation plans and design proposals
├── campus_helper.sql              # Seed data
├── docker-compose.yml
├── LICENSE
├── README.md
└── README.en.md
```

## 9. Configuration

Backend configuration lives in `backend/src/main/resources/application.yml`; common environment variables:

| Variable | Default | Notes |
|------|--------|------|
| `JWT_SECRET_KEY` | none (required) | JWT signing key; startup fails without it |
| `MYSQL_USER` / `MYSQL_PASSWORD` | `root` / `123456` | Database credentials |
| `REDIS_HOST` / `REDIS_PORT` | `localhost` / `6379` | Redis address |
| `CORS_ALLOWED_ORIGIN` | `http://localhost:5173` | Allowed frontend origin |
| `UPLOAD_DIR` | `uploads` | Local upload directory served at `/media/**` |
| `ALIYUN_OSS_ENDPOINT` / `ALIYUN_OSS_ACCESS_KEY_ID` / `ALIYUN_OSS_ACCESS_KEY_SECRET` / `ALIYUN_OSS_BUCKET` | empty | Setting these enables OSS storage; local disk otherwise |

## 10. Build, test and CI

```bash
# Frontend production build
cd frontend && npm run build

# Frontend lint
cd frontend && npm run lint

# Backend package (tests skipped)
mvn -q -f backend/pom.xml -DskipTests package

# Backend tests
mvn -f backend/pom.xml test
```

Some backend tests are `@SpringBootTest` integration tests (for example `TaskAcceptanceMapperTest`) that connect to a real MySQL and Redis and read the seed data from `campus_helper.sql`. Run `docker compose up -d` first for the full suite; the pure unit tests (state machine, service layer, interceptor, storage validation) need no external services.

CI runs on GitHub Actions with two jobs:

- `backend`: JDK 21 with a Maven cache, `mvn -B clean package -DskipTests` (compiles main and test sources, then packages)
- `frontend`: Node 22 with an npm cache, `npm ci` → `npm run lint` → `npm run build`

## 11. Documentation

| Document | Content |
|---|---|
| [docs/README.md](docs/README.md) | Documentation index (Chinese) |
| [docs/architecture.md](docs/architecture.md) | Architecture: state machine, concurrency, caching, indexes, auth, async events |
| [docs/plans/](docs/plans/) | Implementation plan and design proposal for the completion phase |
| [README.md](README.md) | Chinese README |

## 12. Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit and push your changes
4. Open a pull request

Before pushing, make sure `npm run lint`, `npm run build` and `mvn -f backend/pom.xml -DskipTests package` all pass — the same checks CI runs.

## 13. License

[MIT](LICENSE) © 2026 CampusHelper Contributors

---

<div align="center">

**CampusHelper** · Software Engineering and Computing II · Nanjing University

[⬆ Back to top](#campushelper---campus-mutual-aid-platform)

</div>
