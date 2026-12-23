import { db } from "@/lib/db"; import { M } from "@/lib/models"; import { ok, parsePage } from "@/lib/server";
export async function GET(req){ await db(); const {q}=parsePage(req); if(!q) return ok({items:[]});
 const re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i");
 const [reports,campaigns,centers,guides,content]=await Promise.all([
  M.Report.find({$or:[{title:re},{reportId:re},{area:re}]}).limit(5).select("title reportId area status").lean(),
  M.Campaign.find({title:re,status:{$in:["Approved","Ongoing"]}}).limit(5).select("title area date").lean(),
  M.RecyclingCenter.find({name:re,verified:true}).limit(5).select("name area").lean(),
  M.RecyclingGuide.find({$or:[{title:re},{material:re}]}).limit(5).select("title material").lean(),
  M.ContentItem.find({$or:[{title:re},{body:re}],published:true}).limit(5).select("title type").lean(),
 ]);
 return ok({items:[
  ...reports.map(r=>({kind:"Report",title:`${r.reportId} — ${r.title}`,sub:`${r.area} · ${r.status}`,href:"/live-map"})),
  ...campaigns.map(c=>({kind:"Campaign",title:c.title,sub:c.area||"",href:"/campaigns"})),
  ...centers.map(c=>({kind:"Recycling Center",title:c.name,sub:c.area||"",href:"/recycling-centers"})),
  ...guides.map(g=>({kind:"Guide",title:g.title,sub:g.material,href:"/recycling-guide"})),
  ...content.map(c=>({kind:c.type,title:c.title,sub:"",href:"/awareness"})),
 ]}); }
