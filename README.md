# CleanKarachi — Clean & Cool

**Cleaner Streets. Cooler Communities.**

A complete smart environmental management ecosystem for Karachi: citizen waste reporting with a verified resolution lifecycle, collection workforce coordination, live environmental map, recycling education, air-quality and heat monitoring with real provider data, tree plantation and urban cooling initiatives, cleanup campaigns, volunteers, environmental organizations, rewards, EcoAI assistant, analytics and a full admin CMS.

**Theme:** Graphite Gold — background `#171717`, gold `#D6AD55`, text `#F5F5F5`. No green/emerald/cyan/blue brand colors.

## Tech stack
Next.js (App Router, JavaScript/JSX only), Tailwind CSS, GSAP + ScrollTrigger, Font Awesome, Recharts, Leaflet + OpenStreetMap, MongoDB + Mongoose, Zod, bcryptjs, OpenRouter (EcoAI), Cloudinary-ready uploads, PWA.

## Quick start (local demo, zero manual env steps)
```bash
npm install
npm run build
npm start          # http://127.0.0.1:3210
```
Without `MONGODB_URI`, the app boots a real in-process MongoDB (mongodb-memory-server) and seeds demo role accounts, waste categories, recycling guides, FAQs and clearly labelled sample records. Data resets when that demo database stops.

For persistent local data, run MongoDB yourself and set `MONGODB_URI` in `.env.local`.

## Production
Set the environment variables in `.env.example` through your hosting settings (Vercel): `MONGODB_URI` (Atlas), `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, optionally `OPENROUTER_API_KEY`, Cloudinary and email provider keys, and strong `DEMO_*` passwords (or delete demo accounts). See `DEPLOYMENT.md`.

## Commands
| Command | Purpose |
|---|---|
| `npm run dev` | Dev server on port 3210 |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm run seed` | Seed demo data (idempotent) |
| `npm run test:smoke` | 84-check smoke/E2E suite against a running server |
| `npm run icons` | Regenerate PWA icons |

## Honesty rules built in
- Statistics are counted live from MongoDB; unavailable data shows an empty state.
- AQI/temperature come from Open-Meteo / MET Norway with attribution; never invented.
- Recycling centers appear only after admin verification; none are seeded.
- EcoAI never approves reports, verifies evidence, or fabricates measurements.
- Sample records are labelled "(Sample)" / `isSample: true` and must be purged before production launch.

Docs: `PRD.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`, `SECURITY.md`, `DEPLOYMENT.md`.
