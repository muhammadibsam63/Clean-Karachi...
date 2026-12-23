import { db } from "@/lib/db"; import { M } from "@/lib/models";
import { ok, fail, requireRole, parsePage } from "@/lib/server";
export async function GET(req){ const {user,error}=await requireRole("municipal_authority","super_admin","organization","collection_team"); if(error)return error; await db();
 const {params}=parsePage(req);
 const filter={}; if(params.get("category"))filter.category=params.get("category"); if(params.get("area"))filter.area=params.get("area");
 if(params.get("from")||params.get("to")){ filter.createdAt={}; if(params.get("from"))filter.createdAt.$gte=new Date(params.get("from")); if(params.get("to"))filter.createdAt.$lte=new Date(params.get("to")); }
 const reports=await M.Report.find(filter).select("status category area createdAt resolvedAt quantityKg").lean();
 const by=(key)=>{const m={};for(const r of reports){const k=r[key]||"Unknown";m[k]=(m[k]||0)+1;}return Object.entries(m).map(([name,value])=>({name,value})).sort((a,b)=>b.value-a.value);};
 const months={}; for(const r of reports){const k=new Date(r.createdAt).toISOString().slice(0,7);months[k]=months[k]||{month:k,reports:0,resolved:0};months[k].reports++;if(r.status==="Resolved")months[k].resolved++;}
 const teams=await M.CollectionTeam.find().lean();
 const teamPerf=await Promise.all(teams.map(async t=>({name:t.name,total:await M.CollectionTask.countDocuments({team:t._id}),verified:await M.CollectionTask.countDocuments({team:t._id,status:"Verified"})})));
 const [campaigns,participants,volunteers,readings]=await Promise.all([
   M.Campaign.countDocuments(),M.CampaignParticipant.countDocuments({status:"Attended"}),M.VolunteerProfile.countDocuments(),
   M.EnvironmentalReading.find().sort({measuredAt:-1}).limit(30).lean()]);
 const resolved=reports.filter(r=>r.status==="Resolved").length;
 if(params.get("format")==="csv"){
   const rows=[["reportId_or_metric","value"],...by("status").map(s=>[`status:${s.name}`,s.value]),...by("category").map(s=>[`category:${s.name}`,s.value]),...by("area").map(s=>[`area:${s.name}`,s.value]),["total",reports.length],["resolved",resolved]];
   return new Response(rows.map(r=>r.join(",")).join("\n"),{headers:{"content-type":"text/csv","content-disposition":"attachment; filename=clean-karachi-analytics.csv"}});
 }
 return ok({total:reports.length,resolved,resolutionRate:reports.length?Math.round(resolved/reports.length*100):0,
   byStatus:by("status"),byCategory:by("category"),byArea:by("area"),trend:Object.values(months).sort((a,b)=>a.month.localeCompare(b.month)),
   teamPerf,campaigns,attendedParticipants:participants,volunteers,
   readings:readings.reverse().map(r=>({time:new Date(r.measuredAt).toISOString().slice(5,16).replace("T"," "),temperature:r.temperature,pm25:r.pm25,usAqi:r.usAqi}))}); }
