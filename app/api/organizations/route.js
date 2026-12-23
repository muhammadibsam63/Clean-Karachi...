import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, audit, notify } from "@/lib/server";
export async function GET(req) {
  await db();
  const { searchParams } = new URL(req.url);
  const filter = searchParams.get("all") === "1" ? {} : { verificationStatus: "Verified" };
  const items = await M.Organization.find(filter).sort({ createdAt: -1 }).lean();
  return ok({ items });
}
export async function PATCH(req) {
  const { user, error } = await requireRole("organization", "municipal_authority", "super_admin");
  if (error) return error;
  await db();
  const p = z.object({ id: z.string().optional(), name: z.string().max(160).optional(), description: z.string().max(3000).optional(), phone: z.string().max(30).optional(), website: z.string().max(200).optional(), area: z.string().max(60).optional(), type: z.string().max(80).optional(), verificationStatus: z.enum(["Pending", "Verified", "Rejected"]).optional(), verificationNote: z.string().max(1000).optional() }).safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail(p.error.issues[0].message, 422);
  const orgId = p.data.id || user.organization;
  const org = await M.Organization.findById(orgId);
  if (!org) return fail("Organization not found.", 404);
  if (p.data.verificationStatus) {
    if (!["municipal_authority", "super_admin"].includes(user.role)) return fail("Only authority/admin can change verification status.", 403);
    org.verificationStatus = p.data.verificationStatus; org.verificationNote = p.data.verificationNote;
    await notify(org.owner, `Organization ${p.data.verificationStatus}`, `${org.name} verification is now ${p.data.verificationStatus}.`, "organization", "/organization");
  } else {
    if (user.role === "organization" && String(org.owner) !== String(user._id)) return fail("You can only edit your own organization.", 403);
    Object.assign(org, Object.fromEntries(Object.entries(p.data).filter(([k, v]) => v !== undefined && k !== "id")));
  }
  await org.save();
  await audit(user, "organization.update", "Organization", org._id, org.verificationStatus);
  return ok({ organization: org });
}
