# CleanKarachi — Architecture

## Overview
Single Next.js App Router application (JavaScript/JSX only). Server Route Handlers under `app/api/**` are the only write path; React client components call them via `components/ui.jsx#api`. MongoDB (Mongoose) is the source of truth — never localStorage.

## Layers
- `lib/models.js` — 26 Mongoose schemas (23 required + ContentItem, Initiative, CollectionRequest).
- `lib/db.js` — connection (Atlas via `MONGODB_URI`, else in-process local Mongo for demo) + idempotent seeding.
- `lib/server.js` — HS256 JWT sessions (httpOnly cookie), RBAC guard, rate limiting, notifications, audit, rewards, email provider point.
- `lib/environment.js` — Open-Meteo AQI/weather + MET Norway fallback, 15-min cache, reading persistence.
- `lib/ai.js` — EcoAI (OpenRouter free models, timeout, fallback) + Basic-mode answers + category suggestion.
- `components/` — chrome (navbar/footer/search/notifications), EcoAI widget, Leaflet map, GSAP motion, public pages, auth pages, five dashboards.
- `app/` — 29 public pages, 5 dashboard routes, API routes, sitemap/robots/manifest/PWA.

## Key decisions
- Status transitions enforced server-side per role; client-submitted role/points/status never trusted.
- Uploads validated (type/size); Cloudinary when configured, labelled local-demo data-URL fallback otherwise.
- Notifications are DB-backed with 30s polling (near-real-time); email via Brevo/Resend when configured, honest queued state otherwise.
- PWA service worker caches only the static shell; API/submissions are network-only so offline never fakes success.
