import bcrypt from "bcryptjs"; import { z } from "zod"; import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, audit, parsePage, notify } from "@/lib/server";
export async function GET(req){ const {error}=await requireRole("super_admin","municipal_authority"); if(error)return error; await db();
 const {page,limit,q,params}=parsePage(req); const filter={};
 if(params.get("role"))filter.role=params.get("role");
 if(q)filter.$or=[{name:new RegExp(q,"i")},{email:new RegExp(q,"i")}];
 const [items,total]=await Promise.all([M.User.find(filter).sort({createdAt:-1}).skip((page-1)*limit).limit(limit).select("-passwordHash").lean(),M.User.countDocuments(filter)]);
 return ok({items,total,page,pages:Math.ceil(total/limit)}); }
export async function POST(req){ const {user,error}=await requireRole("super_admin"); if(error)return error; await db();
 const p=z.object({name:z.string().min(2).max(120),email:z.string().email(),password:z.string().min(6),role:z.enum(["citizen","collection_team","municipal_authority","organization","super_admin"]),area:z.string().max(60).optional(),teamId:z.string().optional()}).safeParse(await req.json().catch(()=>({})));
 if(!p.success) return fail(p.error.issues[0].message,422);
 if(await M.User.findOne({email:p.data.email.toLowerCase()})) return fail("Email already registered.",409);
 const created=await M.User.create({name:p.data.name,email:p.data.email,passwordHash:await bcrypt.hash(p.data.password,10),role:p.data.role,area:p.data.area,team:p.data.teamId||undefined,emailVerified:true});
 if(p.data.teamId) await M.CollectionTeam.updateOne({_id:p.data.teamId},{$addToSet:{members:created._id}});
 await audit(user,"user.create","User",created._id,created.role);
 return ok({user:{id:String(created._id),name:created.name,email:created.email,role:created.role}},201); }
export async function PATCH(req){ const {user,error}=await requireRole("super_admin"); if(error)return error; await db();
 const {id,role,isActive,teamId}=await req.json().catch(()=>({}));
 if(String(id)===String(user._id)&&isActive===false) return fail("You cannot deactivate your own account.",409);
 const updated=await M.User.findByIdAndUpdate(id,{...(role?{role}:{}),...(isActive!==undefined?{isActive}:{}),...(teamId?{team:teamId}:{})},{new:true}).select("-passwordHash");
 if(!updated) return fail("User not found.",404);
 if(teamId) await M.CollectionTeam.updateOne({_id:teamId},{$addToSet:{members:id}});
 await audit(user,"user.update","User",id,`${role||""} ${isActive!==undefined?"active="+isActive:""}`);
 await notify(id,"Account updated","Your CleanKarachi account role or status was updated by an administrator.","account");
 return ok({user:updated}); }
