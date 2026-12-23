import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, notify, audit, awardPoints } from "@/lib/server";
export async function GET(req, { params }) {
  await db(); const { id } = await params;
  const campaign = await M.Campaign.findById(id).populate("organization", "name verificationStatus").populate("organizer", "name").lean().catch(() => null);
  if (!campaign) return fail("Campaign not found.", 404);
  const participants = await M.CampaignParticipant.find({ campaign: id }).populate("user", "name area").lean();
  return ok({ campaign: { ...campaign, participants: participants.length }, participants });
}
const schema = z.object({ action: z.enum(["register", "cancel-registration", "approve", "reject", "complete", "cancel", "progress", "attendance", "gallery"]), note: z.string().max(2000).optional(), participantId: z.string().optional(), attended: z.boolean().optional(), images: z.array(z.string().max(3000000)).max(6).default([]) });
export async function PATCH(req, { params }) {
  const { user, error } = await requireRole();
  if (error) return error;
  await db(); const { id } = await params;
  const p = schema.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail("Invalid action.", 422);
  const campaign = await M.Campaign.findById(id);
  if (!campaign) return fail("Campaign not found.", 404);
  const isAuthority = ["municipal_authority", "super_admin"].includes(user.role);
  const isOrganizer = String(campaign.organizer) === String(user._id);
  const { action } = p.data;
  if (action === "register") {
    if (!["Approved", "Ongoing"].includes(campaign.status)) return fail("Registration is open only for approved campaigns.", 409);
    const count = await M.CampaignParticipant.countDocuments({ campaign: id, status: { $ne: "Cancelled" } });
    if (campaign.capacity && count >= campaign.capacity) return fail("This campaign is full.", 409);
    try { await M.CampaignParticipant.create({ campaign: id, user: user._id }); }
    catch { return fail("You are already registered for this campaign.", 409); }
    await notify(user._id, "Campaign registration confirmed", `You registered for ${campaign.title}.`, "campaign", "/citizen?tab=campaigns");
    await notify(campaign.organizer, "New volunteer registered", `${user.name} joined ${campaign.title}.`, "campaign", "");
    return ok({ registered: true });
  }
  if (action === "cancel-registration") {
    await M.CampaignParticipant.updateOne({ campaign: id, user: user._id }, { status: "Cancelled" });
    return ok({ cancelled: true });
  }
  if (["approve", "reject"].includes(action)) {
    if (!isAuthority) return fail("Only Municipal Authority or Super Admin can approve campaigns.", 403);
    campaign.status = action === "approve" ? "Approved" : "Rejected"; await campaign.save();
    await notify(campaign.organizer, `Campaign ${campaign.status}`, campaign.title, "campaign", "");
  } else if (["complete", "cancel"].includes(action)) {
    if (!isAuthority && !isOrganizer) return fail("Only the organizer or authority can update this campaign.", 403);
    campaign.status = action === "complete" ? "Completed" : "Cancelled"; await campaign.save();
  } else if (action === "progress") {
    if (!isAuthority && !isOrganizer) return fail("Only the organizer or authority can post progress.", 403);
    campaign.progressUpdates.push({ text: p.data.note || "Progress update", by: user._id }); await campaign.save();
  } else if (action === "gallery") {
    if (!isAuthority && !isOrganizer) return fail("Only the organizer or authority can add photos.", 403);
    campaign.gallery.push(...p.data.images); await campaign.save();
  } else if (action === "attendance") {
    if (!isAuthority && !isOrganizer) return fail("Only the organizer or authority can verify attendance.", 403);
    const part = await M.CampaignParticipant.findById(p.data.participantId);
    if (!part || String(part.campaign) !== String(id)) return fail("Participant not found.", 404);
    part.status = p.data.attended ? "Attended" : "Absent"; part.attendanceVerifiedBy = user._id; await part.save();
    if (p.data.attended) { await awardPoints(part.user, 25, `Verified attendance: ${campaign.title}`, "campaign", `${id}:${part.user}`); await M.VolunteerProfile.updateOne({ user: part.user }, { $inc: { hoursVerified: 3 } }); }
    return ok({ participant: part });
  }
  await audit(user, `campaign.${action}`, "Campaign", id, campaign.title);
  return ok({ campaign });
}
export async function DELETE(req, { params }) {
  const { user, error } = await requireRole("super_admin", "municipal_authority");
  if (error) return error;
  const { id } = await params;
  await M.Campaign.findByIdAndDelete(id);
  await audit(user, "campaign.delete", "Campaign", id);
  return ok({ deleted: true });
}
