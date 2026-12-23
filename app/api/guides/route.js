import { z } from "zod"; import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, audit } from "@/lib/server";
export async function GET(){ await db(); return ok({items: await M.RecyclingGuide.find({published:true}).lean()}); }
export async function POST(req){ const {user,error}=await requireRole("super_admin","municipal_authority"); if(error)return error; await db();
 const p=z.object({id:z.string().optional(),title:z.string().min(2).max(160),material:z.string().max(60),summary:z.string().max(500).optional(),instructions:z.array(z.string()).default([]),published:z.boolean().optional()}).safeParse(await req.json().catch(()=>({})));
 if(!p.success) return fail(p.error.issues[0].message,422);
 const guide=p.data.id?await M.RecyclingGuide.findByIdAndUpdate(p.data.id,p.data,{new:true}):await M.RecyclingGuide.create(p.data);
 await audit(user,"guide.save","RecyclingGuide",guide._id,guide.title); return ok({guide}); }
export async function DELETE(req){ const {user,error}=await requireRole("super_admin"); if(error)return error; const {id}=await req.json().catch(()=>({})); await M.RecyclingGuide.findByIdAndDelete(id); await audit(user,"guide.delete","RecyclingGuide",id); return ok({deleted:true}); }
