import { z } from "zod"; import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, currentUser, rateLimit } from "@/lib/server"; import { askEcoAI } from "@/lib/ai";
export async function GET(){ const user=await currentUser(); if(!user) return ok({items:[]}); await db();
 return ok({items: await M.AIConversation.find({user:user._id}).sort({updatedAt:-1}).limit(20).lean()}); }
export async function POST(req){ if(!rateLimit(req,"ai",30)) return fail("EcoAI is busy right now. Please wait a minute and try again.",429);
 const p=z.object({message:z.string().trim().min(1).max(2000),conversationId:z.string().nullish(),history:z.array(z.object({role:z.string(),content:z.string().max(2000)})).max(20).nullish().transform((v)=>v||[])}).safeParse(await req.json().catch(()=>({})));
 if(!p.success) return fail("Please write a message for EcoAI first.",422);
 const {reply,mode,providerStatus}=await askEcoAI([...p.data.history,{role:"user",content:p.data.message}]);
 const user=await currentUser(); let conversationId=p.data.conversationId||undefined;
 if(user){ await db();
   if(conversationId){ await M.AIConversation.findOneAndUpdate({_id:conversationId,user:user._id},{$push:{messages:[{role:"user",content:p.data.message},{role:"assistant",content:reply}]}}); }
   else { const c=await M.AIConversation.create({user:user._id,title:p.data.message.slice(0,60),messages:[{role:"user",content:p.data.message},{role:"assistant",content:reply}]}); conversationId=String(c._id); }
 }
 return ok({reply,mode,providerStatus:providerStatus??null,conversationId:conversationId||null,label: mode==="ai"?"AI-generated guidance — verify important decisions with authorities":"Basic mode · answers from CleanKarachi guides and records"}); }
export async function DELETE(req){ const user=await currentUser(); if(!user) return fail("Please sign in.",401); await db();
 const {id}=await req.json().catch(()=>({})); await M.AIConversation.deleteOne({_id:id,user:user._id}); return ok({deleted:true}); }
