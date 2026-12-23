import { z } from "zod"; import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, audit, parsePage } from "@/lib/server";
export async function GET(req){ const {error}=await requireRole("super_admin","municipal_authority"); if(error)return error; await db();
 const {q,params}=parsePage(req); const filter={}; if(params.get("type"))filter.type=params.get("type"); if(q)filter.title=new RegExp(q,"i");
 return ok({items: await M.ContentItem.find(filter).sort({type:1,order:1}).lean()}); }
export async function POST(req){ const {user,error}=await requireRole("super_admin","municipal_authority"); if(error)return error; await db();
 const p=z.object({id:z.string().optional(),type:z.enum(["faq","article","announcement","awareness","page"]),title:z.string().min(2).max(200),body:z.string().min(2).max(10000),category:z.string().max(80).optional(),published:z.boolean().default(true),order:z.number().default(0)}).safeParse(await req.json().catch(()=>({})));
 if(!p.success) return fail(p.error.issues[0].message,422);
 const item=p.data.id?await M.ContentItem.findByIdAndUpdate(p.data.id,p.data,{new:true}):await M.ContentItem.create(p.data);
 await audit(user,"content.save","ContentItem",item._id,item.title); return ok({item}); }
export async function DELETE(req){ const {user,error}=await requireRole("super_admin"); if(error)return error; const {id}=await req.json().catch(()=>({}));
 await M.ContentItem.findByIdAndDelete(id); await audit(user,"content.delete","ContentItem",id); return ok({deleted:true}); }
