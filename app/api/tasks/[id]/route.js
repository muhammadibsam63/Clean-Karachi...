import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, notify, audit } from "@/lib/server";

// Collection team actions only: start + submit evidence. Teams can NEVER verify.
const schema = z.object({ action: z.enum(["start", "evidence"]), notes: z.string().max(2000).optional(), images: z.array(z.string().max(3000000)).max(6).default([]), quantityKg: z.number().min(0).max(100000).optional(), disposalInfo: z.string().max(500).optional() });
export async function PATCH(req, { params }) {
  const { user, error } = await requireRole("collection_team");
  if (error) return error;
  await db();
  const { id } = await params;
  const p = schema.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail(p.error.issues[0].message, 422);
  const task = await M.CollectionTask.findById(id);
  if (!task) return fail("Task not found.", 404);
  if (String(task.team) !== String(user.team)) return fail("This task is assigned to another team.", 403);
  const report = task.report ? await M.Report.findById(task.report) : null;
  if (p.data.action === "start") {
    if (!["Assigned", "Returned"].includes(task.status)) return fail(`Task is already ${task.status}.`, 409);
    task.status = "In Progress"; task.startedAt = new Date(); await task.save();
    if (report) { const from = report.status; report.status = "In Progress"; await report.save(); await M.ReportStatusHistory.create({ report: report._id, from, to: "In Progress", by: user._id, byRole: user.role, note: "Collection team started work" }); await notify(report.reporter, "Work started", `A collection team started work on your report ${report.reportId}.`, "report", "/citizen?tab=reports"); }
  } else {
    if (!["In Progress", "Assigned", "Returned"].includes(task.status)) return fail(`Evidence cannot be submitted while task is ${task.status}.`, 409);
    if (!p.data.images.length) return fail("Add at least one after-photo as evidence.", 422);
    await M.TaskEvidence.create({ task: task._id, report: task.report, images: p.data.images, notes: p.data.notes, submittedBy: user._id });
    task.status = "Evidence Submitted"; task.completedAt = new Date(); task.completionNotes = p.data.notes; task.quantityKg = p.data.quantityKg; task.disposalInfo = p.data.disposalInfo; await task.save();
    if (report) { const from = report.status; report.status = "Awaiting Verification"; await report.save(); await M.ReportStatusHistory.create({ report: report._id, from, to: "Awaiting Verification", by: user._id, byRole: user.role, note: "Evidence submitted by collection team" }); }
    const authorities = await M.User.find({ role: { $in: ["municipal_authority", "super_admin"] } }).select("_id").lean();
    for (const a of authorities) await notify(a._id, "Evidence submitted", `Task for ${report?.reportId || "collection"} awaits verification.`, "task", "/authority?tab=verify");
  }
  await audit(user, `task.${p.data.action}`, "CollectionTask", task._id, task.status);
  return ok({ task });
}
export async function GET(req, { params }) {
  const { user, error } = await requireRole("collection_team", "municipal_authority", "super_admin");
  if (error) return error;
  await db(); const { id } = await params;
  const task = await M.CollectionTask.findById(id).populate("report").populate("team", "name area").lean();
  if (!task) return fail("Task not found.", 404);
  const evidence = await M.TaskEvidence.find({ task: id }).sort({ createdAt: -1 }).lean();
  return ok({ task, evidence });
}
