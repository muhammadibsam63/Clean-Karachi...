import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, requireRole } from "@/lib/server";
export async function GET(){ const {user,error}=await requireRole(); if(error)return error; await db();
 const items=await M.Notification.find({user:user._id}).sort({createdAt:-1}).limit(50).lean();
 return ok({items, unread: items.filter(i=>!i.read).length}); }
export async function PATCH(req){ const {user,error}=await requireRole(); if(error)return error; await db();
 const {id,all}=await req.json().catch(()=>({}));
 if(all) await M.Notification.updateMany({user:user._id,read:false},{read:true});
 else if(id) await M.Notification.updateOne({_id:id,user:user._id},{read:true});
 return ok({done:true}); }
