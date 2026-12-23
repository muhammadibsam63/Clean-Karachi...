import bcrypt from "bcryptjs"; import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, setSession, publicUser, rateLimit } from "@/lib/server";
export async function POST(req) {
  if (!rateLimit(req, "login", 20)) return fail("Too many sign-in attempts. Please wait a minute.", 429);
  const p = z.object({ email: z.string().email(), password: z.string().min(1) }).safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail("Enter a valid email and password.", 422);
  await db();
  const user = await M.User.findOne({ email: p.data.email.toLowerCase() }).select("+passwordHash");
  if (!user || !user.passwordHash || !(await bcrypt.compare(p.data.password, user.passwordHash))) return fail("Incorrect email or password.", 401);
  if (!user.isActive) return fail("This account has been deactivated. Contact the administrator.", 403);
  await setSession(user);
  return ok({ user: publicUser(user) });
}
