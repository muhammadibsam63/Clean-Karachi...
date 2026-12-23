# CleanKarachi — Security

- **Passwords:** bcrypt hashing; hashes and tokens `select:false`, never returned.
- **Sessions:** HS256 JWT in httpOnly, SameSite=Lax cookie (Secure in production), 7-day expiry, timing-safe verification.
- **RBAC:** every sensitive API checks role server-side (`requireRole`). Citizens/teams cannot change report status; teams cannot verify own evidence; unverified organizations cannot create campaigns; only super admin creates privileged accounts.
- **Never trust client:** role, points, verification and report status are server-derived. Rewards use unique dedupe keys (no double-claims).
- **Validation:** Zod schemas on writes; report coordinates bounded to Karachi; regex search input escaped where user-controlled.
- **Rate limiting:** login/register/forgot/AI/report/contact per-IP windows.
- **Uploads:** JPG/PNG/WebP only, 2 MB cap; Cloudinary in production.
- **Privacy:** public report lists expose reporter name + area only; street addresses never public.
- **Headers:** nosniff, frame deny, referrer policy. Secrets only in env (`.env.local` gitignored; production via hosting settings).
- **Audit:** sensitive actions logged with actor, role, entity and details.
- **AI safety:** EcoAI cannot approve/verify/resolve or invent measurements; answers labelled; Basic mode when no key.
