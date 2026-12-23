import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, audit, parsePage, currentUser } from "@/lib/server";
export async function GET(req) {
  await db(); const { q, params } = parsePage(req);
  const user = await currentUser();
  const filter = {};
  if (!user || !["super_admin", "municipal_authority"].includes(user.role)) { filter.verified = true; filter.isActive = true; }
  if (params.get("material")) filter.materials = params.get("material");
  if (params.get("area")) filter.area = params.get("area");
  if (q) filter.$or = [{ name: new RegExp(q, "i") }, { area: new RegExp(q, "i") }, { address: new RegExp(q, "i") }];
  return ok({ items: await M.RecyclingCenter.find(filter).sort({ name: 1 }).lean() });
}
const schema = z.object({ id: z.string().optional(), name: z.string().min(2).max(160), address: z.string().max(300).optional(), area: z.string().max(60).optional(), lat: z.number().optional(), lng: z.number().optional(), phone: z.string().max(30).optional(), email: z.string().email().optional().or(z.literal("")), materials: z.array(z.string()).default([]), hours: z.string().max(120).optional(), verified: z.boolean().optional(), isActive: z.boolean().optional() });
export async function POST(req) {
  const { user, error } = await requireRole("super_admin", "municipal_authority");
  if (error) return error;
  await db();
  const p = schema.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail(p.error.issues[0].message, 422);
  const center = p.data.id ? await M.RecyclingCenter.findByIdAndUpdate(p.data.id, p.data, { new: true }) : await M.RecyclingCenter.create({ ...p.data, addedBy: user._id });
  await audit(user, "center.save", "RecyclingCenter", center._id, center.name);
  return ok({ center }, p.data.id ? 200 : 201);
}
export async function DELETE(req) {
  const { user, error } = await requireRole("super_admin");
  if (error) return error;
  const { id } = await req.json().catch(() => ({}));
  await M.RecyclingCenter.findByIdAndDelete(id);
  await audit(user, "center.delete", "RecyclingCenter", id);
  return ok({ deleted: true });
}
