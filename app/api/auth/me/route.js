import { ok, currentUser, publicUser } from "@/lib/server";
export async function GET() { const u = await currentUser(); return ok({ user: publicUser(u) }); }
