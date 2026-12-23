import { ok, fail, rateLimit } from "@/lib/server"; import { suggestCategory, askEcoAI } from "@/lib/ai"; import { db } from "@/lib/db"; import { M } from "@/lib/models";
export async function POST(req){ if(!rateLimit(req,"ai-suggest",30)) return fail("Please wait a minute.",429);
 const {text,kind}=await req.json().catch(()=>({}));
 if(kind==="campaign"){ const {reply,mode}=await askEcoAI([{role:"user",content:`Write a short, inspiring campaign description (max 90 words) for: ${String(text||"").slice(0,500)}`}]); return ok({description:reply,mode}); }
 if(kind==="summary"){ const {reply,mode}=await askEcoAI([{role:"user",content:`Summarize this waste report in 2 sentences for an authority officer. Do not approve or verify it: ${String(text||"").slice(0,1500)}`}]); return ok({summary:reply,mode}); }
 if(kind==="trend"){ await db(); const readings=await M.EnvironmentalReading.find().sort({measuredAt:-1}).limit(24).lean();
   if(!readings.length) return ok({summary:"No stored environmental readings yet. Open Air Quality or Heat Monitoring to fetch live provider data first.",mode:"basic"});
   const avg=(k)=>{const v=readings.map(r=>r[k]).filter(x=>x!=null);return v.length?(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1):"unavailable";};
   return ok({summary:`From ${readings.length} stored Open-Meteo readings: average temperature ${avg("temperature")}°C, average PM2.5 ${avg("pm25")} µg/m³, average US AQI ${avg("usAqi")}. These are stored provider readings, not AI estimates.`,mode:"basic"}); }
 return ok(suggestCategory(text)); }
