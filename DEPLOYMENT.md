# CleanKarachi — Deployment

## 1. GitHub
Create an empty repository (e.g. `clean-karachi`) in your GitHub account, then push this folder:
```bash
git init && git add -A && git commit -m "CleanKarachi — Clean & Cool ecosystem"
git branch -M main
git remote add origin https://github.com/<your-username>/clean-karachi.git
git push -u origin main
```
`.env.local`, `node_modules`, `.next` and `.data` are gitignored.

## 2. MongoDB Atlas
Create a cluster + database user, allow network access, and copy the connection string into Vercel env as `MONGODB_URI` (never paste it in chat or commit it).

## 3. Vercel
Import the GitHub repo (Next.js auto-detected; no extra config needed). Set environment variables from `.env.example`:
`MONGODB_URI`, `AUTH_SECRET` (long random), `NEXT_PUBLIC_APP_URL`, `OPENROUTER_API_KEY` (optional), Cloudinary keys (optional), `BREVO_API_KEY` or `RESEND_API_KEY` + `EMAIL_FROM` (optional), and strong `DEMO_*` passwords.
Deploy, then open the production URL and sign in with each role to verify.

## 4. Before public launch
- Delete sample data: admin screens, or purge documents with `isSample: true` (reports, campaigns, initiative, sample org/team/users) once real accounts exist.
- Change or delete demo account passwords; create real authority/team accounts from Super Admin → Users.
- Add and verify real recycling centers (none are seeded).
- Confirm EcoAI mode, email delivery, Cloudinary uploads and PWA install on a real phone.

## Local verification performed
Production build, ESLint, 84-check smoke/E2E suite (full report lifecycle + RBAC negatives), desktop/mobile screenshots with overflow checks. Live Atlas/OpenRouter/Cloudinary/email/physical-device checks require production credentials and are marked not tested until then.
