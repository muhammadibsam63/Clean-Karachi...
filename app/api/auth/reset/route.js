import bcrypt from "bcryptjs"; import crypto from "crypto"; import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail } from "@/lib/server";
export async function POST(req) {
  const p = z.object({ token: z.string().min(10), password: z.string().min(6).max(100) }).safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail("Password must be at least 6 characters and the reset link must be valid.", 422);
  await db();
  const hash = crypto.createHash("sha256").update(p.data.token).digest("hex");
  const user = await M.User.findOne({ resetToken: hash, resetExpires: { $gt: new Date() } }).select("+resetToken");
  if (!user) return fail("This reset link is invalid or has expired. Request a new one.", 400);
  user.passwordHash = await bcrypt.hash(p.data.password, 10); user.resetToken = undefined; user.resetExpires = undefined;
  await user.save();
  return ok({ message: "Password updated. Please sign in." });
}
