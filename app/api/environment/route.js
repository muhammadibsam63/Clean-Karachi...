import { ok } from "@/lib/server"; import { getEnvironment } from "@/lib/environment";
export async function GET(){ return ok(await getEnvironment()); }
