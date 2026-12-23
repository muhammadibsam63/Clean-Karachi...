import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, currentUser, notify, audit, parsePage } from "@/lib/server";
import { CAMPAIGN_TYPES } from "@/lib/constants";
export async function GET(req) {
  await db(); const { page, limit, q, params } = parsePage(req);
  const user = await currentUser();
  const filter = {};
  if (params.get("mine") === "1" && user) filter.organizer = user._id;
  else if (!user || !["municipal_authority", "super_admin"].includes(user.role)) filter.status = { $in: ["Approved", "Ongoing", "Completed"] };
  if (params.get("status")) filter.status = params.get("status");
  if (params.get("type")) filter.type = params.get("type");
  if (q) filter.title = new RegExp(q, "i");
  const items = await M.Campaign.find(filter).sort({ date: 1 }).skip((page - 1) * limit).limit(limit).populate("organization", "name verificationStatus").lean();
  const withCounts = await Promise.all(items.map(async (c) => ({ ...c, participants: await M.CampaignParticipant.countDocuments({ campaign: c._id, status: { $ne: "Cancelled" } }) })));
  return ok({ items: withCounts, total: await M.Campaign.countDocuments(filter), page });
}
const schema = z.object({ title: z.string().min(4).max(180), type: z.enum(CAMPAIGN_TYPES), description: z.string().min(10).max(4000), location: z.string().min(2).max(300), area: z.string().max(60).optional(), lat: z.number().optional(), lng: z.number().optional(), date: z.string(), capacity: z.number().min(1).max(100000).optional(), targetTrees: z.number().min(0).optional() });
export async function POST(req) {
  const { user, error } = await requireRole("municipal_authority", "organization", "super_admin");
  if (error) return error;
  await db();
  if (user.role === "organization") {
    const org = await M.Organization.findById(user.organization);
    if (!org || org.verificationStatus !== "Verified") return fail("Only verified organizations can create campaigns. Your organization verification is pending.", 403);
  }
  const p = schema.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail(p.error.issues[0].message, 422);
  const campaign = await M.Campaign.create({ ...p.data, date: new Date(p.data.date), organizer: user._id, organization: user.organization, status: user.role === "organization" ? "Pending Approval" : "Approved" });
  await audit(user, "campaign.create", "Campaign", campaign._id, campaign.title);
  if (campaign.status === "Pending Approval") {
    const auth = await M.User.find({ role: { $in: ["municipal_authority", "super_admin"] } }).select("_id").lean();
    for (const a of auth) await notify(a._id, "Campaign awaiting approval", campaign.title, "campaign", "/authority?tab=campaigns");
  }
  return ok({ campaign }, 201);
}
