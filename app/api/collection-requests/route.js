import { z } from "zod"; import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, notify, audit } from "@/lib/server";
export async function GET(){ const {user,error}=await requireRole(); if(error)return error; await db();
 const filter=["municipal_authority","super_admin"].includes(user.role)?{}:{user:user._id};
 return ok({items: await M.CollectionRequest.find(filter).sort({createdAt:-1}).populate("user","name").populate("team","name").lean()}); }
export async function POST(req){ const {user,error}=await requireRole("citizen","organization","super_admin"); if(error)return error; await db();
 const p=z.object({material:z.string().min(2).max(60),quantityKg:z.number().min(0).max(100000).optional(),area:z.string().min(2).max(60),address:z.string().max(300).optional(),preferredDate:z.string().optional(),notes:z.string().max(2000).optional()}).safeParse(await req.json().catch(()=>({})));
 if(!p.success) return fail(p.error.issues[0].message,422);
 const item=await M.CollectionRequest.create({...p.data,preferredDate:p.data.preferredDate?new Date(p.data.preferredDate):undefined,user:user._id});
 const auth=await M.User.find({role:{$in:["municipal_authority","super_admin"]}}).select("_id").lean();
 for(const a of auth) await notify(a._id,"New collection request",`${p.data.material} collection in ${p.data.area}`,"collection","/authority?tab=collections");
 return ok({request:item},201); }
export async function PATCH(req){ const {user,error}=await requireRole("municipal_authority","super_admin"); if(error)return error; await db();
 const {id,status,teamId}=await req.json().catch(()=>({}));
 const item=await M.CollectionRequest.findByIdAndUpdate(id,{status,team:teamId||undefined},{new:true});
 if(!item) return fail("Request not found.",404);
 await notify(item.user,"Collection request updated",`Your ${item.material} collection request is now ${status}.`,"collection","/citizen?tab=collections");
 await audit(user,"collection.update","CollectionRequest",id,status); return ok({request:item}); }
