# Latihan NestJS — Student API

REST API for student data built with NestJS, Prisma, and PostgreSQL. Supports
basic CRUD plus a per-major statistics endpoint.

docs : https://docs.google.com/document/d/1TiHrbcl96WvIjYYjhTh5iz0aDwM4wS8tUx-hlhFPlGI/edit?usp=sharing

## Stack

- NestJS 12 (ESM, TypeScript)
- Prisma 7 (`prisma-client` generator + `@prisma/adapter-pg`)
- PostgreSQL 17 (Docker Compose)
- Vitest for unit and e2e tests

## Prerequisites

- Node.js >= 20.19
- npm
- Docker with Compose

## Setup

```bash
npm install
cp .env.example .env
docker compose up -d
npm run db:generate
npm run db:migrate
```

Default local database: `postgres:postgres@localhost:5432/latihan`.
Configuration is read from `DATABASE_URL` in `.env`.

## Run

```bash
npm run start:dev     # watch mode
npm run start         # normal
npm run build         # compile
npm run start:prod    # run compiled build
```

## Endpoints

| Method | Path              | Description                         |
| ------ | ----------------- | ----------------------------------- |
| GET    | `/`               | Health hello                        |
| GET    | `/students`       | List students (newest first)        |
| GET    | `/students/stats` | Total and counts grouped by `major` |
| GET    | `/students/:id`   | Get one student                     |
| POST   | `/students`       | Create a student                    |
| PATCH  | `/students/:id`   | Update a student                    |
| DELETE | `/students/:id`   | Delete a student                    |

Example:

```bash
curl -X POST localhost:3000/students \
  -H 'content-type: application/json' \
  -d '{"name":"Test Student","email":"test@example.ac.id","major":"Teknik Informatika"}'

curl localhost:3000/students/stats
# {"total":1,"byMajor":[{"major":"Teknik Informatika","total":1}]}
```

Email must be unique (duplicate returns `409`). Validation errors return `400`,
unknown ids return `404`.

## Tests

```bash
npm run test          # unit tests (no database needed)
npm run test:e2e      # e2e tests (requires the database to be running)
npm run test:cov
```

## Useful commands

```bash
npm run db:generate   # generate Prisma Client into src/generated/prisma
npm run db:migrate    # create/apply migrations
npm run db:studio     # open Prisma Studio
docker compose down   # stop the database (data is kept)
docker compose down -v # stop and delete the volume
```
