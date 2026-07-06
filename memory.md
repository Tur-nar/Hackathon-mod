# Memory — User Module, Better Auth, Response Wrapper, Validation, And Hackathons

Last updated: 2026-07-06 07:03:20 WAT

## What was built

Better Auth is integrated with Prisma/Postgres and uses the generated Prisma client through `src/lib/database/prisma.service.ts`. Users have a `Role` enum with `PARTICIPANT` and `ADMIN`, defaulting to `PARTICIPANT`, and Better Auth signup cannot set `role`.

Added a `UserModule` under `src/module/user/` with:

- `GET /user/all` in `user.controller.ts`, protected by `AuthGuard` and `@Roles(['ADMIN'])`.
- `GET /user/:id` in `user.controller.ts`, protected by `AuthGuard`.
- `UserService` methods using `PrismaService` for user lookup.

Added a global response wrapper:

- `src/common/interceptors/response/response.interceptor.ts` wraps successful responses in `{ statusCode, message, data }`.
- `src/common/decorators/response-message/response-message.decorator.ts` provides `@ResponseMessage('...')`.
- `src/main.ts` wires the interceptor globally with `app.useGlobalInterceptors(app.get(ResponseInterceptor))`.

Installed `class-validator` and `class-transformer`. Added a global `ValidationPipe` in `src/main.ts` with `whitelist: true`, `transform: true`, and a custom `BadRequestException` factory that returns validation errors as `{ property, message }[]`.

Added Hackathon persistence to `prisma/schema.prisma`:

- `Hackathon` has `name`, optional `description`, `startDate`, `endDate`, `isActive`, and an author relation to `User`.
- `HackathonParticipant` links users to hackathons with `@@unique([hackathonId, userId])`.
- `User` now has `authoredHackathons` and `hackathonParticipations` relations.
- Migration `20260706012446_add_hackathons` was created and applied.

Built Hackathon CRUD:

- `src/module/hackathon/hackathon.controller.ts` is protected with `AuthGuard`.
- `POST /hackathon`, `PATCH /hackathon/:id`, and `DELETE /hackathon/:id` require `@Roles(['ADMIN'])`.
- Reads are available to any authenticated user.
- Create uses `@Session()` from `@thallesp/nestjs-better-auth` and passes `session.user.id` as `authorId`.
- Write endpoints use `@ResponseMessage(...)`.
- `src/module/hackathon/hackathon.service.ts` uses `PrismaService` for create, list, detail, update, and delete, with `NotFoundException` for missing records.

Added `POST /hackathon/:id/join`:

- Protected with `AuthGuard` and `@Roles(['PARTICIPANT'])`.
- Uses `@Session()` to pass the logged-in user's id to the service.
- Checks hackathon existence, `isActive === true`, and `endDate` has not passed.
- Creates a `HackathonParticipant` record and returns `{ id, hackathonId, userId, joinedAt }`.
- Relies on the database unique constraint for duplicate protection and maps Prisma `P2002` to `BadRequestException`.

## Decisions made

Infrastructure stays global under `src/lib`, while feature modules live under `src/module/<name>/`. Prisma access is constructor-injected through `PrismaService`; feature code does not instantiate Prisma directly.

The `@thallesp/nestjs-better-auth` `Roles` decorator uses `user.role`, so app roles use the uppercase Prisma enum value `ADMIN`.

Response messages default to `"Success"` unless a route/controller sets `@ResponseMessage(...)`.

Hackathons map to the `hackathon` table and participants map to `hackathon_participant`, matching the existing lower-case table naming style used by Better Auth tables.

Validation errors are flattened with dotted paths for nested properties.

Hackathon DTO fields are `startsAt` and `endAt`, mapped in the service to Prisma fields `startDate` and `endDate`.

The backend build excludes the separate `frontend/` Next.js app through `tsconfig.build.json`.

## Problems solved

Prisma 7 requires the Postgres driver adapter at runtime, so `PrismaService` constructs the generated client with `PrismaPg` and the `DATABASE_URL` from Nest `ConfigService`.

Better Auth origin errors in Postman are caused by missing or null `Origin` headers when cookies are present. Local requests should send `Origin: http://localhost:3000` and clear stale Postman cookies if needed.

The Nest CLI HackathonService placeholders have been replaced with real Prisma CRUD logic.

## Current state

`npm run db:format`, `npm run db:migrate -- --name add_hackathons`, `npm run db:generate`, `npm run build`, and `npm run lint` pass after adding the Hackathon schema, global validation pipe, Hackathon CRUD, and participant join endpoint. The Prisma migration for Better Auth tables, user roles, and hackathon tables has been applied to the configured Prisma Postgres database.

## Next session starts with

Next feature work can add Hackathon participant leave/list-participants endpoints using `HackathonParticipant`.

## Open questions

No open implementation blockers. Decide later whether user and hackathon responses should be wrapped in DTO classes or kept as selected Prisma fields.
