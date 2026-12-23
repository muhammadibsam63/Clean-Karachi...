import { z } from "zod"; import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, audit } from "@/lib/server";
export async function GET(){ await db(); return ok({items: await M.WasteCategory.find().sort({name:1}).lean()}); }
export async function POST(req){ const {user,error}=await requireRole("super_admin","municipal_authority"); if(error)return error; await db();
 const p=z.object({id:z.string().optional(),name:z.string().min(2).max(80),description:z.string().max(500).optional(),disposalGuidance:z.string().max(1000).optional(),recyclable:z.boolean().optional(),isActive:z.boolean().optional()}).safeParse(await req.json().catch(()=>({})));
 if(!p.success) return fail(p.error.issues[0].message,422);
 try{ const cat=p.data.id?await M.WasteCategory.findByIdAndUpdate(p.data.id,p.data,{new:true}):await M.WasteCategory.create(p.data);
 await audit(user,"category.save","WasteCategory",cat._id,cat.name); return ok({category:cat}); }catch(e){ return fail(e.code===11000?"A category with this name already exists.":e.message,409);} }
export async function DELETE(req){ const {user,error}=await requireRole("super_admin"); if(error)return error; const {id}=await req.json().catch(()=>({})); await M.WasteCategory.findByIdAndDelete(id); await audit(user,"category.delete","WasteCategory",id); return ok({deleted:true}); }
