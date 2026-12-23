import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "./db.js";
import { M } from "./models.js";

const SECRET = () => process.env.AUTH_SECRET || "local-demo-secret-change-in-production-please";
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
export function signToken(payload, days = 7) {
  const body = { ...payload, exp: Math.floor(Date.now() / 1000) + days * 86400 };
  const data = `${b64({ alg: "HS256", typ: "JWT" })}.${b64(body)}`;
  const sig = crypto.createHmac("sha256", SECRET()).update(data).digest("base64url");
  return `${data}.${sig}`;
}
export function verifyToken(token) {
  try {
    const [h, p, s] = token.split(".");
    const expect = crypto.createHmac("sha256", SECRET()).update(`${h}.${p}`).digest("base64url");
    if (!crypto.timingSafeEqual(Buffer.from(s), Buffer.from(expect))) return null;
    const payload = JSON.parse(Buffer.from(p, "base64url").toString());
    return payload.exp > Date.now() / 1000 ? payload : null;
  } catch { return null; }
}
export async function setSession(user) {
  const c = await cookies();
  c.set("ck_session", signToken({ sub: String(user._id), role: user.role }), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 7 * 86400 });
}
export async function clearSession() { (await cookies()).delete("ck_session"); }
export async function currentUser() {
  await db();
  const token = (await cookies()).get("ck_session")?.value;
  if (!token) return null;
  const p = verifyToken(token);
  if (!p) return null;
  const u = await M.User.findById(p.sub).lean();
  return u && u.isActive ? u : null;
}
export const ok = (data, status = 200) => NextResponse.json({ success: true, data }, { status });
export const fail = (message, status = 400) => NextResponse.json({ success: false, error: message }, { status });

export async function requireRole(...roles) {
  const user = await currentUser();
  if (!user) return { error: fail("Please sign in to continue.", 401) };
  if (roles.length && !roles.includes(user.role)) return { error: fail("You do not have permission to perform this action.", 403) };
  return { user };
}

// simple in-memory rate limiter (per instance)
const hits = new Map();
export function rateLimit(req, key, limit = 60, windowMs = 60000) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const k = `${key}:${ip}`; const now = Date.now();
  const arr = (hits.get(k) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(k, arr);
  return arr.length <= limit;
}

export async function notify(userId, title, message, type = "info", link = "") {
  if (!userId) return;
  try { await M.Notification.create({ user: userId, title, message, type, link }); } catch {}
}
export async function audit(user, action, entity, entityId, details = "") {
  try { await M.AuditLog.create({ actor: user?._id, actorRole: user?.role, action, entity, entityId: String(entityId || ""), details }); } catch {}
}
export async function awardPoints(userId, points, reason, refType, refId) {
  const dedupeKey = `${refType}:${refId}:${userId}:${reason}`;
  try {
    await M.RewardTransaction.create({ user: userId, points, reason, refType, refId: String(refId), dedupeKey });
    const u = await M.User.findByIdAndUpdate(userId, { $inc: { points } }, { new: true });
    const badges = [[50, "Eco Starter"], [150, "Clean Streets Champion"], [400, "Karachi Green Guardian"]];
    for (const [need, badge] of badges)
      if (u.points >= need) await M.Achievement.updateOne({ dedupeKey: `${userId}:${badge}` }, { $setOnInsert: { user: userId, badge, description: `Earned ${need}+ verified points`, dedupeKey: `${userId}:${badge}` } }, { upsert: true });
    await notify(userId, "Reward points earned", `You earned ${points} points: ${reason}`, "reward", "/citizen?tab=rewards");
    return true;
  } catch { return false; } // duplicate dedupeKey → no double award
}
export const publicUser = (u) => u && ({ id: String(u._id), name: u.name, email: u.email, role: u.role, phone: u.phone || "", area: u.area || "", avatar: u.avatar || "", points: u.points || 0, emailVerified: !!u.emailVerified, organization: u.organization ? String(u.organization) : null, team: u.team ? String(u.team) : null, notificationPrefs: u.notificationPrefs || { email: true, inApp: true } });
export function parsePage(req) {
  const u = new URL(req.url);
  return { page: Math.max(1, +u.searchParams.get("page") || 1), limit: Math.min(100, Math.max(1, +u.searchParams.get("limit") || 20)), q: u.searchParams.get("q") || "", params: u.searchParams };
}
export async function sendEmail(to, subject, text) {
  // Email provider integration point (Brevo/Resend/SMTP via env). Honest state when unconfigured.
  if (!process.env.BREVO_API_KEY && !process.env.RESEND_API_KEY) return { sent: false, reason: "Email provider not configured" };
  try {
    if (process.env.BREVO_API_KEY) {
      const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json" }, body: JSON.stringify({ sender: { email: process.env.EMAIL_FROM || "no-reply@cleankarachi.app", name: "CleanKarachi" }, to: [{ email: to }], subject, textContent: text }) });
      return { sent: r.ok, reason: r.ok ? "" : `Brevo ${r.status}` };
    }
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" }, body: JSON.stringify({ from: process.env.EMAIL_FROM || "CleanKarachi <onboarding@resend.dev>", to, subject, text }) });
    return { sent: r.ok, reason: r.ok ? "" : `Resend ${r.status}` };
  } catch (e) { return { sent: false, reason: e.message }; }
}
