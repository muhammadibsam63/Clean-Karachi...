import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { M } from "./models.js";
import { MATERIAL_CATEGORIES } from "./constants.js";
import { GUIDES, FAQS, ARTICLES, SAMPLE_REPORTS, SAMPLE_CAMPAIGNS } from "./seed-data.js";

let mem = null;
async function uri() {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  // Local demo only: real MongoDB via in-process memory server (never localStorage).
  if (!mem) {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const fs = await import("fs"); const path = await import("path");
    const dbPath = path.join(process.cwd(), ".data", "demo-mongo");
    fs.mkdirSync(dbPath, { recursive: true });
    mem = await MongoMemoryServer.create({ instance: { dbPath, storageEngine: "wiredTiger" } });
    console.log("[CleanKarachi] No MONGODB_URI set — using local in-process MongoDB for demo. Set MONGODB_URI (Atlas) for production persistence.");
  }
  return mem.getUri("clean-karachi");
}

export async function db() {
  if (!global.__ckConn) {
    global.__ckConn = (async () => {
      if (mongoose.connection.readyState !== 1) await mongoose.connect(await uri(), { serverSelectionTimeoutMS: 15000 });
      await seed();
      return mongoose.connection;
    })().catch((e) => { global.__ckConn = null; throw e; });
  }
  return global.__ckConn;
}

// Demo accounts: in production they exist ONLY when DEMO_* env vars are set
// (passwords never hardcoded for production). Local demo defaults apply only
// outside production so the ZIP runs with zero manual steps.
const demoDefault = (v) => (process.env.NODE_ENV === "production" ? undefined : v);
export const DEMO = () => [
  { key: "CITIZEN", name: "Demo Citizen", email: process.env.DEMO_CITIZEN_EMAIL || demoDefault("citizen@cleankarachi.demo"), password: process.env.DEMO_CITIZEN_PASSWORD || demoDefault("Citizen@123"), role: "citizen", area: "Gulshan-e-Iqbal" },
  { key: "TEAM", name: "Demo Collection Lead", email: process.env.DEMO_TEAM_EMAIL || demoDefault("team@cleankarachi.demo"), password: process.env.DEMO_TEAM_PASSWORD || demoDefault("Team@12345"), role: "collection_team", area: "Korangi" },
  { key: "AUTHORITY", name: "Demo Municipal Officer", email: process.env.DEMO_AUTHORITY_EMAIL || demoDefault("authority@cleankarachi.demo"), password: process.env.DEMO_AUTHORITY_PASSWORD || demoDefault("Authority@123"), role: "municipal_authority", area: "Saddar" },
  { key: "ORG", name: "Demo Organization Admin", email: process.env.DEMO_ORG_EMAIL || demoDefault("org@cleankarachi.demo"), password: process.env.DEMO_ORG_PASSWORD || demoDefault("Org@123456"), role: "organization", area: "Clifton" },
  { key: "ADMIN", name: "Super Admin", email: process.env.DEMO_ADMIN_EMAIL || demoDefault("admin@cleankarachi.demo"), password: process.env.DEMO_ADMIN_PASSWORD || demoDefault("Admin@12345"), role: "super_admin", area: "Karachi" },
].filter((d) => d.email && d.password);

let seeded = false;
export async function seed() {
  if (seeded) return; seeded = true;
  try {
    for (const name of MATERIAL_CATEGORIES)
      await M.WasteCategory.updateOne({ name }, { $setOnInsert: { name, description: `${name} waste category`, recyclable: !["Mixed Waste", "Construction Waste"].includes(name) } }, { upsert: true });
    if ((await M.RecyclingGuide.countDocuments()) === 0) await M.RecyclingGuide.insertMany(GUIDES);
    if ((await M.ContentItem.countDocuments()) === 0) await M.ContentItem.insertMany([...FAQS, ...ARTICLES]);
    await M.PlatformSettings.updateOne({ key: "site" }, { $setOnInsert: { key: "site", value: { heroTitle: "Together, Let's Make Karachi Cleaner & Cooler.", heroText: "One connected platform empowering communities to report waste, improve recycling, support greener neighborhoods, and build a healthier Karachi.", announcement: "" } } }, { upsert: true });

    const users = {};
    for (const d of DEMO()) {
      // passwordHash has select:false in the schema — must opt in explicitly,
      // otherwise u.passwordHash is undefined and bcrypt.compare throws.
      let u = await M.User.findOne({ email: d.email }).select("+passwordHash");
      if (!u) u = await M.User.create({ name: d.name, email: d.email, passwordHash: await bcrypt.hash(d.password, 10), role: d.role, area: d.area, emailVerified: true, isSample: true });
      else if (process.env[`DEMO_${d.key}_PASSWORD`] && (!u.passwordHash || !(await bcrypt.compare(d.password, u.passwordHash)))) { u.passwordHash = await bcrypt.hash(d.password, 10); await u.save(); }
      users[d.role] = u;
    }
    if (!users.citizen || !users.organization || !users.collection_team || !users.municipal_authority) return; // no demo env in production: skip sample seeding
    let org = await M.Organization.findOne({ name: "Karachi Green Foundation (Sample)" });
    if (!org) org = await M.Organization.create({ name: "Karachi Green Foundation (Sample)", type: "Environmental NGO", description: "Sample verified organization seeded for demonstration.", email: users.organization.email, area: "Clifton", owner: users.organization._id, verificationStatus: "Verified", isSample: true });
    if (!users.organization.organization) { users.organization.organization = org._id; await users.organization.save(); }

    let team = await M.CollectionTeam.findOne({ name: "Korangi Collection Team A (Sample)" });
    if (!team) team = await M.CollectionTeam.create({ name: "Korangi Collection Team A (Sample)", area: "Korangi", leader: users.collection_team._id, members: [users.collection_team._id], vehicle: "Compactor Truck", isSample: true });
    if (!users.collection_team.team) { users.collection_team.team = team._id; await users.collection_team.save(); }

    if ((await M.Report.countDocuments()) === 0) {
      for (const r of SAMPLE_REPORTS) {
        const rep = await M.Report.create({ ...r, reporter: users.citizen._id, assignedTeam: ["Assigned", "In Progress", "Awaiting Verification"].includes(r.status) ? team._id : undefined, resolvedAt: r.status === "Resolved" ? new Date() : undefined });
        await M.ReportStatusHistory.create({ report: rep._id, from: "", to: r.status, by: users.citizen._id, byRole: "citizen", note: "Sample report seeded for demonstration" });
        if (["Assigned", "In Progress", "Awaiting Verification"].includes(r.status)) {
          const task = await M.CollectionTask.create({ report: rep._id, team: team._id, assignedBy: users.municipal_authority._id, title: `Collect: ${r.title}`, instructions: "Clear the site, take before-and-after photos and submit evidence.", priority: r.severity === "Critical" ? "Urgent" : "Normal", status: r.status === "Awaiting Verification" ? "Evidence Submitted" : r.status, scheduledFor: new Date() });
          rep.assignedTask = task._id; await rep.save();
        }
      }
    }
    if ((await M.Campaign.countDocuments()) === 0)
      for (const c of SAMPLE_CAMPAIGNS) await M.Campaign.create({ ...c, organizer: users.organization._id, organization: org._id });
    if ((await M.Initiative.countDocuments()) === 0)
      await M.Initiative.create({ name: "Gulshan Green Corridor (Sample)", kind: "Tree Plantation", location: "Gulshan-e-Iqbal, Karachi (sample)", area: "Gulshan-e-Iqbal", lat: 24.92, lng: 67.1, description: "Sample initiative seeded for demonstration. Verified tree counts only increase after authority verification.", organizer: users.organization._id, organization: org._id, status: "In Progress", progress: 35, targetTrees: 500, verifiedTrees: 0, verified: true, isSample: true });
  } catch (e) { seeded = false; console.error("[seed]", e.message); throw e; }
}
