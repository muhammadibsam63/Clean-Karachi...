import { db } from "@/lib/db"; import { M } from "@/lib/models"; import { ok, parsePage } from "@/lib/server";
export async function GET(req){ await db(); const {params}=parsePage(req);
 const filter={published:true}; if(params.get("type")) filter.type=params.get("type");
 const [items,settings]=await Promise.all([M.ContentItem.find(filter).sort({order:1,createdAt:-1}).lean(),M.PlatformSettings.findOne({key:"site"}).lean()]);
 return ok({items,settings:settings?.value||{}}); }
