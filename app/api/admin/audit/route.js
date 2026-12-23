import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, requireRole, parsePage } from "@/lib/server";
export async function GET(req){ const {error}=await requireRole("super_admin"); if(error)return error; await db();
 const {page,limit}=parsePage(req);
 const [items,total]=await Promise.all([M.AuditLog.find().sort({createdAt:-1}).skip((page-1)*limit).limit(limit).populate("actor","name email").lean(),M.AuditLog.countDocuments()]);
 return ok({items,total,page}); }
