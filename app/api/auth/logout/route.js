import { ok, clearSession } from "@/lib/server";
export async function POST() { await clearSession(); return ok({ loggedOut: true }); }
