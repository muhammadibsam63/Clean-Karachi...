import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, requireRole, audit } from "@/lib/server";
export async function GET(){ await db(); const s=await M.PlatformSettings.findOne({key:"site"}).lean(); return ok({settings:s?.value||{}}); }
export async function PATCH(req){ const {user,error}=await requireRole("super_admin"); if(error)return error; await db();
 const body=await req.json().catch(()=>({}));
 const current=(await M.PlatformSettings.findOne({key:"site"}).lean())?.value||{};
 const value={...current,...Object.fromEntries(Object.entries(body).filter(([k])=>["heroTitle","heroText","announcement","seoTitle","seoDescription"].includes(k)))};
 await M.PlatformSettings.updateOne({key:"site"},{$set:{value}},{upsert:true});
 await audit(user,"settings.update","PlatformSettings","site"); return ok({settings:value}); }
