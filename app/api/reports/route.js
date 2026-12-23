import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, currentUser, notify, audit, rateLimit, parsePage } from "@/lib/server";
import { REPORT_CATEGORIES } from "@/lib/constants";

export async function GET(req) {
  await db();
  const { page, limit, q, params } = parsePage(req);
  const user = await currentUser();
  const filter = {};
  if (params.get("status")) filter.status = params.get("status");
  if (params.get("category")) filter.category = params.get("category");
  if (params.get("area")) filter.area = params.get("area");
  if (params.get("mine") === "1") { if (!user) return fail("Please sign in.", 401); filter.reporter = user._id; }
  if (q) filter.$or = [{ title: new RegExp(q, "i") }, { reportId: new RegExp(q, "i") }, { area: new RegExp(q, "i") }];
  const [items, total] = await Promise.all([
    M.Report.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate("reporter", "name").populate("assignedTeam", "name").lean(),
    M.Report.countDocuments(filter),
  ]);
  // Privacy: hide precise reporter identity details publicly; keep area-level location.
  return ok({ items: items.map((r) => ({ ...r, reporter: r.reporter ? { name: r.reporter.name } : null })), total, page, pages: Math.ceil(total / limit) });
}

const schema = z.object({
  title: z.string().min(4).max(160), description: z.string().min(10).max(4000),
  category: z.enum(REPORT_CATEGORIES), severity: z.enum(["Low", "Medium", "High", "Critical"]).default("Medium"),
  area: z.string().min(2).max(60), landmark: z.string().max(160).optional(), address: z.string().max(300).optional(),
  lat: z.number().min(24.5).max(25.3).optional(), lng: z.number().min(66.7).max(67.6).optional(),
  images: z.array(z.string().max(3000000)).max(5).default([]), materialCategory: z.string().max(60).optional(),
});
export async function POST(req) {
  const { user, error } = await requireRole("citizen", "organization", "municipal_authority", "super_admin");
  if (error) return error;
  if (!rateLimit(req, "report", 20)) return fail("Too many reports. Please wait a minute.", 429);
  const p = schema.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail(p.error.issues[0].message, 422);
  const d = p.data;
  // duplicate warning: nearby open report same category within ~300m
  let duplicates = [];
  if (d.lat && d.lng) {
    duplicates = await M.Report.find({ category: d.category, status: { $nin: ["Resolved", "Rejected"] }, lat: { $gte: d.lat - 0.003, $lte: d.lat + 0.003 }, lng: { $gte: d.lng - 0.003, $lte: d.lng + 0.003 } }).select("reportId title status area").limit(5).lean();
  }
  const count = await M.Report.countDocuments();
  const report = await M.Report.create({ ...d, reporter: user._id, status: "Submitted", reportId: `CK-${100000 + count + Math.floor(Math.random() * 900)}` });
  await M.ReportStatusHistory.create({ report: report._id, from: "", to: "Submitted", by: user._id, byRole: user.role, note: "Report submitted by citizen" });
  for (const img of d.images) await M.ReportImage.create({ report: report._id, url: img.startsWith("data:") ? "[stored-inline]" : img, kind: "before", uploadedBy: user._id });
  await notify(user._id, "Report submitted", `Your report ${report.reportId} was submitted and is awaiting authority review.`, "report", `/citizen?tab=reports`);
  const authorities = await M.User.find({ role: { $in: ["municipal_authority", "super_admin"] }, isActive: true }).select("_id").lean();
  for (const a of authorities) await notify(a._id, "New waste report", `${report.reportId}: ${report.title} (${report.area})`, "report", "/authority?tab=reports");
  await audit(user, "report.create", "Report", report._id, report.reportId);
  return ok({ report, duplicates, duplicateWarning: duplicates.length ? "Similar open reports exist nearby. Your report was still submitted; authorities will merge duplicates if needed." : null }, 201);
}
