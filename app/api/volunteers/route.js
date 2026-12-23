import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, notify } from "@/lib/server";
export async function GET(req) {
  const { user, error } = await requireRole();
  if (error) return error;
  await db();
  const { searchParams } = new URL(req.url);
  if (searchParams.get("all") === "1") {
    if (!["municipal_authority", "super_admin", "organization"].includes(user.role)) return fail("Permission denied.", 403);
    const items = await M.VolunteerProfile.find().populate("user", "name email area points").lean();
    return ok({ items });
  }
  const profile = await M.VolunteerProfile.findOne({ user: user._id }).lean();
  const participations = await M.CampaignParticipant.find({ user: user._id }).populate("campaign", "title type date status location").sort({ createdAt: -1 }).lean();
  return ok({ profile, participations });
}
export async function POST(req) {
  const { user, error } = await requireRole();
  if (error) return error;
  await db();
  const p = z.object({ skills: z.array(z.string().max(60)).max(20).default([]), interests: z.array(z.string().max(60)).max(20).default([]), availability: z.string().max(120).optional(), area: z.string().max(60).optional() }).safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail(p.error.issues[0].message, 422);
  const profile = await M.VolunteerProfile.findOneAndUpdate({ user: user._id }, { ...p.data, user: user._id }, { upsert: true, new: true });
  await notify(user._id, "Volunteer profile saved", "You can now register for cleanup and plantation campaigns.", "volunteer", "/campaigns");
  return ok({ profile });
}
