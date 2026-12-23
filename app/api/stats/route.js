import { db } from "@/lib/db"; import { M } from "@/lib/models"; import { ok } from "@/lib/server";
export async function GET(){ await db();
 const [totalReports,resolved,pending,campaigns,volunteers,citizens,teams,organizations,centers,initiatives,verifiedTrees,kgAgg]=await Promise.all([
  M.Report.countDocuments(),M.Report.countDocuments({status:"Resolved"}),M.Report.countDocuments({status:{$nin:["Resolved","Rejected"]}}),
  M.Campaign.countDocuments({status:{$in:["Approved","Ongoing","Completed"]}}),M.VolunteerProfile.countDocuments(),
  M.User.countDocuments({role:"citizen"}),M.CollectionTeam.countDocuments({isActive:true}),
  M.Organization.countDocuments({verificationStatus:"Verified"}),M.RecyclingCenter.countDocuments({verified:true,isActive:true}),
  M.Initiative.countDocuments(),M.Initiative.aggregate([{$group:{_id:null,t:{$sum:"$verifiedTrees"}}}]),
  M.CollectionTask.aggregate([{$match:{status:"Verified"}},{$group:{_id:null,t:{$sum:"$quantityKg"}}}]),
 ]);
 return ok({totalReports,resolved,pending,campaigns,volunteers,citizens,teams,organizations,centers,initiatives,verifiedTrees:verifiedTrees[0]?.t||0,wasteCollectedKg:kgAgg[0]?.t||0,
  resolutionRate: totalReports?Math.round(resolved/totalReports*100):0, note:"Live counts from the CleanKarachi database. Local demo includes clearly labelled sample records."}); }
