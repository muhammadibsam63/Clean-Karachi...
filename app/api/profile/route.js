import { z } from "zod"; import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, publicUser } from "@/lib/server";
export async function GET(){ const {user,error}=await requireRole(); if(error)return error; await db();
 const profile=await M.Profile.findOne({user:user._id}).lean(); return ok({user:publicUser(user),profile}); }
export async function PATCH(req){ const {user,error}=await requireRole(); if(error)return error; await db();
 const p=z.object({name:z.string().min(2).max(120).optional(),phone:z.string().max(30).optional(),area:z.string().max(60).optional(),avatar:z.string().max(3000000).optional(),bio:z.string().max(1000).optional(),notificationPrefs:z.object({email:z.boolean(),inApp:z.boolean()}).optional()}).safeParse(await req.json().catch(()=>({})));
 if(!p.success) return fail(p.error.issues[0].message,422);
 const {bio,...rest}=p.data;
 const updated=await M.User.findByIdAndUpdate(user._id,rest,{new:true});
 if(bio!==undefined) await M.Profile.findOneAndUpdate({user:user._id},{user:user._id,bio},{upsert:true});
 return ok({user:publicUser(updated)}); }
