import bcrypt from "bcryptjs"; import crypto from "crypto"; import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, setSession, publicUser, rateLimit, notify, sendEmail, audit } from "@/lib/server";
const schema = z.object({ name: z.string().min(2).max(120), email: z.string().email(), password: z.string().min(6).max(100), phone: z.string().max(30).optional(), area: z.string().max(60).optional(), accountType: z.enum(["citizen", "organization"]).default("citizen"), organizationName: z.string().max(160).optional() });
export async function POST(req) {
  if (!rateLimit(req, "register", 10)) return fail("Too many attempts. Please wait a minute.", 429);
  const body = await req.json().catch(() => ({}));
  const p = schema.safeParse(body);
  if (!p.success) return fail(p.error.issues[0].message, 422);
  await db();
  if (await M.User.findOne({ email: p.data.email.toLowerCase() })) return fail("An account with this email already exists. Please sign in.", 409);
  const verifyToken = crypto.randomBytes(24).toString("hex");
  const user = await M.User.create({ name: p.data.name, email: p.data.email, passwordHash: await bcrypt.hash(p.data.password, 10), role: p.data.accountType === "organization" ? "organization" : "citizen", phone: p.data.phone, area: p.data.area, verifyToken });
  if (p.data.accountType === "organization") {
    const org = await M.Organization.create({ name: p.data.organizationName || p.data.name, email: p.data.email, area: p.data.area, owner: user._id, verificationStatus: "Pending" });
    user.organization = org._id; await user.save();
  }
  const mail = await sendEmail(user.email, "Verify your CleanKarachi account", `Welcome to CleanKarachi. Verify: ${process.env.NEXT_PUBLIC_APP_URL || ""}/verify?token=${verifyToken}`);
  await notify(user._id, "Welcome to CleanKarachi", "Your account is ready. Report waste, join campaigns and help Karachi become cleaner and cooler.", "account");
  await audit(user, "register", "User", user._id, user.role);
  await setSession(user);
  return ok({ user: publicUser(user), emailVerification: mail.sent ? "sent" : "queued — email provider not configured; account works, verification email will be sent once configured" }, 201);
}
