# CleanKarachi — API Documentation

Base: `/api`. Responses: `{ success: true, data }` or `{ success: false, error }` with proper HTTP status. Auth: httpOnly `ck_session` JWT cookie. Zod validation on writes; rate limits on auth/AI/report/contact.

## Auth
- `POST /auth/register` — citizen or organization (pending verification). Privileged roles cannot self-register.
- `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- `POST /auth/forgot`, `POST /auth/reset`, `POST /auth/verify`, `POST /auth/change-password`
- `GET|PATCH /profile` — profile, avatar, notification preferences.

## Reports & tasks (core lifecycle)
- `GET /reports?status&category&area&q&mine&page&limit` — public list (reporter name only).
- `POST /reports` — citizen/org/authority; duplicate warning; unique `CK-` ID. 401 unauthenticated.
- `GET /reports/[id]` — report + status history + task.
- `PATCH /reports/[id]` — **authority/admin only**: review, approve, reject, assign (creates task), verify (resolve + rewards), return.
- `DELETE /reports/[id]` — super admin.
- `GET /tasks`, `GET /tasks/[id]` — team (own team only) / authority / admin.
- `PATCH /tasks/[id]` — **collection team only**: start, evidence. Teams can never verify.

## Campaigns, volunteers, organizations, initiatives
- `GET|POST /campaigns` — create: authority/admin (approved) or verified org (pending approval).
- `GET|PATCH|DELETE /campaigns/[id]` — register, cancel-registration, approve, reject, complete, progress, gallery, attendance (awards points).
- `GET|POST /volunteers` — own profile/participations; `?all=1` for authority/org/admin.
- `GET|PATCH /organizations` — public verified list; verification changes authority/admin only.
- `GET|POST|DELETE /initiatives` — verified org/authority/admin; verifiedTrees set by authority only.

## Waste, recycling, collections, teams
- `GET|POST|DELETE /categories`, `GET|POST|DELETE /guides`, `GET|POST|DELETE /centers` (public: verified+active only).
- `GET|POST|PATCH /collection-requests`, `GET|POST|PATCH /teams` (manage: authority/admin).

## Platform
- `GET /stats` (DB counts), `GET /search?q=`, `GET /content?type=`, `GET /leaderboard`
- `GET /environment` — real Open-Meteo/MET Norway data or honest unavailable.
- `POST /ai/chat`, `GET|DELETE /ai/chat` (history), `POST /ai/suggest` (category/campaign/summary/trend).
- `GET|PATCH /notifications`, `GET /rewards`, `POST /upload` (validated image; Cloudinary or labelled local fallback).
- `POST|GET|PATCH /contact`.
- `GET /analytics?from&to&category&area` (+ `format=csv`) — authority/admin/org/team.
- Admin: `GET|POST|PATCH /admin/users`, `GET|POST|DELETE /admin/content`, `GET|PATCH /admin/settings`, `GET /admin/audit`.
