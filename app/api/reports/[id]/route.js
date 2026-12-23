import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, currentUser, notify, audit, awardPoints } from "@/lib/server";

export async function GET(req, { params }) {
  await db(); const { id } = await params;
  const report = await M.Report.findById(id).populate("reporter", "name").populate("assignedTeam", "name area").lean().catch(() => null);
  if (!report) return fail("Report not found.", 404);
  const history = await M.ReportStatusHistory.find({ report: id }).sort({ createdAt: 1 }).populate("by", "name role").lean();
  const task = report.assignedTask ? await M.CollectionTask.findById(report.assignedTask).lean() : null;
  return ok({ report, history, task });
}

// Authority/admin lifecycle actions. Citizens & teams can never call this.
const schema = z.object({ action: z.enum(["review", "approve", "reject", "assign", "verify", "return"]), teamId: z.string().optional(), note: z.string().max(1000).optional(), priority: z.enum(["Low", "Normal", "High", "Urgent"]).optional(), scheduledFor: z.string().optional() });
export async function PATCH(req, { params }) {
  const { user, error } = await requireRole("municipal_authority", "super_admin");
  if (error) return error;
  const { id } = await params;
  const p = schema.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail("Invalid action.", 422);
  const report = await M.Report.findById(id);
  if (!report) return fail("Report not found.", 404);
  const from = report.status; const { action, note } = p.data;
  const transition = async (to, noteText) => {
    report.status = to; await report.save();
    await M.ReportStatusHistory.create({ report: report._id, from, to, by: user._id, byRole: user.role, note: noteText || note || "" });
    await audit(user, `report.${action}`, "Report", report._id, `${from} → ${to}`);
    await notify(report.reporter, `Report ${to}`, `Your report ${report.reportId} is now ${to}.${note ? " " + note : ""}`, "report", "/citizen?tab=reports");
  };
  if (action === "review") { if (from !== "Submitted") return fail(`Cannot review a report that is ${from}.`, 409); await transition("Under Review"); }
  else if (action === "approve") { if (!["Submitted", "Under Review"].includes(from)) return fail(`Cannot approve a report that is ${from}.`, 409); await transition("Approved"); }
  else if (action === "reject") { if (!["Submitted", "Under Review", "Approved"].includes(from)) return fail(`Cannot reject a report that is ${from}.`, 409); report.rejectionReason = note || "Rejected after review"; await transition("Rejected"); }
  else if (action === "assign") {
    if (!["Approved", "Assigned"].includes(from)) return fail("Only approved reports can be assigned to a collection team.", 409);
    if (!p.data.teamId) return fail("Select a collection team to assign.", 422);
    const team = await M.CollectionTeam.findById(p.data.teamId);
    if (!team || !team.isActive) return fail("Selected team not found or inactive.", 404);
    const task = await M.CollectionTask.create({ report: report._id, team: team._id, assignedBy: user._id, title: `Collect: ${report.title}`, instructions: note || "Clear the site, take before-and-after photos and submit evidence.", priority: p.data.priority || "Normal", scheduledFor: p.data.scheduledFor ? new Date(p.data.scheduledFor) : new Date() });
    report.assignedTeam = team._id; report.assignedTask = task._id;
    await transition("Assigned", `Assigned to ${team.name}`);
    const members = await M.User.find({ $or: [{ team: team._id }, { _id: team.leader }] }).select("_id").lean();
    for (const m of members) await notify(m._id, "New collection task", `${report.reportId}: ${report.title} (${report.area})`, "task", "/team?tab=tasks");
    return ok({ report, task });
  }
  else if (action === "verify") {
    if (from !== "Awaiting Verification") return fail("Only reports awaiting verification can be verified as resolved.", 409);
    const task = await M.CollectionTask.findById(report.assignedTask);
    if (task) { task.status = "Verified"; task.verifiedAt = new Date(); task.verifiedBy = user._id; await task.save(); report.quantityKg = task.quantityKg; report.disposalInfo = task.disposalInfo; }
    report.resolvedAt = new Date(); report.resolutionNote = note || "Verified by authority";
    await transition("Resolved", note || "Evidence verified by authority");
    await awardPoints(report.reporter, 50, `Report ${report.reportId} resolved`, "report", report._id);
    if (task) { const members = await M.User.find({ team: task.team }).select("_id").lean(); for (const m of members) await awardPoints(m._id, 30, `Collection task verified for ${report.reportId}`, "task", task._id); }
  }
  else if (action === "return") {
    if (from !== "Awaiting Verification") return fail("Only reports awaiting verification can be returned.", 409);
    const task = await M.CollectionTask.findById(report.assignedTask);
    if (task) { task.status = "Returned"; task.returnReason = note || "Evidence insufficient"; await task.save(); }
    await transition("In Progress", note || "Returned for more evidence");
  }
  return ok({ report });
}

export async function DELETE(req, { params }) {
  const { user, error } = await requireRole("super_admin");
  if (error) return error;
  const { id } = await params;
  const r = await M.Report.findByIdAndDelete(id);
  if (!r) return fail("Report not found.", 404);
  await audit(user, "report.delete", "Report", id, r.reportId);
  return ok({ deleted: true });
}
