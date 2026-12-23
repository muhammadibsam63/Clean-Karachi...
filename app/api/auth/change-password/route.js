import bcrypt from "bcryptjs"; import { z } from "zod";
import { M } from "@/lib/models";
import { ok, fail, requireRole } from "@/lib/server";
export async function POST(req) {
  const { user, error } = await requireRole(); if (error) return error;
  const p = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(6).max(100) }).safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail("New password must be at least 6 characters.", 422);
  const u = await M.User.findById(user._id).select("+passwordHash");
  if (!u.passwordHash || !(await bcrypt.compare(p.data.currentPassword, u.passwordHash))) return fail("Current password is incorrect.", 401);
  u.passwordHash = await bcrypt.hash(p.data.newPassword, 10); await u.save();
  return ok({ message: "Password changed successfully." });
}
