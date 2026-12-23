import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, parsePage } from "@/lib/server";
export async function GET(req) {
  const { user, error } = await requireRole("collection_team", "municipal_authority", "super_admin");
  if (error) return error;
  await db();
  const { page, limit, params } = parsePage(req);
  const filter = {};
  if (user.role === "collection_team") filter.team = user.team;
  if (params.get("status")) filter.status = params.get("status");
  if (params.get("team")) filter.team = params.get("team");
  const [items, total] = await Promise.all([
    M.CollectionTask.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate("report").populate("team", "name area").lean(),
    M.CollectionTask.countDocuments(filter),
  ]);
  return ok({ items, total, page, pages: Math.ceil(total / limit) });
}
