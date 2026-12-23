import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail } from "@/lib/server";
export async function POST(req) {
  const { token } = await req.json().catch(() => ({}));
  if (!token) return fail("Verification token missing.", 422);
  await db();
  const user = await M.User.findOne({ verifyToken: token }).select("+verifyToken");
  if (!user) return fail("This verification link is invalid.", 400);
  user.emailVerified = true; user.verifyToken = undefined; await user.save();
  return ok({ message: "Email verified successfully." });
}
