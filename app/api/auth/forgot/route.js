import crypto from "crypto"; import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, rateLimit, sendEmail } from "@/lib/server";
export async function POST(req) {
  if (!rateLimit(req, "forgot", 5)) return fail("Too many requests. Please wait.", 429);
  const p = z.object({ email: z.string().email() }).safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail("Enter a valid email.", 422);
  await db();
  const user = await M.User.findOne({ email: p.data.email.toLowerCase() });
  let mailState = "If an account exists for this email, a reset link has been prepared.";
  if (user) {
    const token = crypto.randomBytes(24).toString("hex");
    user.resetToken = crypto.createHash("sha256").update(token).digest("hex");
    user.resetExpires = new Date(Date.now() + 3600000); await user.save();
    const mail = await sendEmail(user.email, "Reset your CleanKarachi password", `Reset your password: ${process.env.NEXT_PUBLIC_APP_URL || ""}/reset-password?token=${token} (valid 1 hour)`);
    if (!mail.sent) mailState = "Reset link prepared, but email provider is not configured yet, so the email could not be sent. Please contact the administrator.";
  }
  return ok({ message: mailState });
}
