import { z } from "zod";
import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, audit } from "@/lib/server";
export async function GET() {
  const { error } = await requireRole("municipal_authority", "super_admin", "collection_team");
  if (error) return error;
  await db();
  const teams = await M.CollectionTeam.find().populate("leader", "name email").populate("members", "name email").lean();
  const withStats = await Promise.all(teams.map(async (t) => ({ ...t, totalTasks: await M.CollectionTask.countDocuments({ team: t._id }), verifiedTasks: await M.CollectionTask.countDocuments({ team: t._id, status: "Verified" }) })));
  return ok({ items: withStats });
}
export async function POST(req) {
  const { user, error } = await requireRole("municipal_authority", "super_admin");
  if (error) return error;
  await db();
  const p = z.object({ name: z.string().min(2).max(120), area: z.string().max(60).optional(), phone: z.string().max(30).optional(), vehicle: z.string().max(80).optional(), leaderEmail: z.string().email().optional() }).safeParse(await req.json().catch(() => ({})));
  if (!p.success) return fail(p.error.issues[0].message, 422);
  let leader;
  if (p.data.leaderEmail) {
    leader = await M.User.findOne({ email: p.data.leaderEmail.toLowerCase() });
    if (!leader) return fail("No user found with that leader email. The leader must register first, then an admin sets their role.", 404);
  }
  const team = await M.CollectionTeam.create({ name: p.data.name, area: p.data.area, phone: p.data.phone, vehicle: p.data.vehicle, leader: leader?._id, members: leader ? [leader._id] : [] });
  if (leader) { leader.team = team._id; if (leader.role === "citizen") leader.role = "collection_team"; await leader.save(); }
  await audit(user, "team.create", "CollectionTeam", team._id, team.name);
  return ok({ team }, 201);
}
export async function PATCH(req) {
  const { user, error } = await requireRole("municipal_authority", "super_admin");
  if (error) return error;
  await db();
  const { id, isActive, name, area } = await req.json().catch(() => ({}));
  const team = await M.CollectionTeam.findByIdAndUpdate(id, { ...(isActive !== undefined ? { isActive } : {}), ...(name ? { name } : {}), ...(area ? { area } : {}) }, { new: true });
  if (!team) return fail("Team not found.", 404);
  await audit(user, "team.update", "CollectionTeam", id);
  return ok({ team });
}
