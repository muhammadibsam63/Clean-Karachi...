import { db } from "@/lib/db"; import { M } from "@/lib/models"; import { ok } from "@/lib/server";
export async function GET(){ await db();
 const items=await M.User.find({points:{$gt:0},isActive:true}).sort({points:-1}).limit(20).select("name area points role").lean();
 return ok({items: items.map(u=>({name:u.name,area:u.area||"Karachi",points:u.points}))}); }
