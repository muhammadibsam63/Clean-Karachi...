import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, requireRole } from "@/lib/server";
export async function GET(){ const {user,error}=await requireRole(); if(error)return error; await db();
 const [transactions,badges]=await Promise.all([M.RewardTransaction.find({user:user._id}).sort({createdAt:-1}).limit(50).lean(),M.Achievement.find({user:user._id}).lean()]);
 const monthStart=new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);
 const monthly=transactions.filter(t=>new Date(t.createdAt)>=monthStart).reduce((s,t)=>s+t.points,0);
 return ok({points:user.points||0,transactions,badges,monthly}); }
