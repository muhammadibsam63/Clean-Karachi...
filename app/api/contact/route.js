import { z } from "zod"; import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, rateLimit, audit } from "@/lib/server";
export async function POST(req){ if(!rateLimit(req,"contact",10)) return fail("Too many messages. Please wait.",429); await db();
 const p=z.object({name:z.string().min(2).max(120),email:z.string().email(),subject:z.string().min(2).max(200),message:z.string().min(5).max(4000)}).safeParse(await req.json().catch(()=>({})));
 if(!p.success) return fail(p.error.issues[0].message,422);
 const msg=await M.ContactMessage.create(p.data); return ok({message:"Thank you. Your message has been received.",id:String(msg._id)},201); }
export async function GET(){ const {error}=await requireRole("super_admin","municipal_authority"); if(error)return error; await db();
 return ok({items: await M.ContactMessage.find().sort({createdAt:-1}).limit(100).lean()}); }
export async function PATCH(req){ const {user,error}=await requireRole("super_admin","municipal_authority"); if(error)return error; await db();
 const {id,status}=await req.json().catch(()=>({}));
 const msg=await M.ContactMessage.findByIdAndUpdate(id,{status},{new:true}); await audit(user,"contact.update","ContactMessage",id,status); return ok({msg}); }
