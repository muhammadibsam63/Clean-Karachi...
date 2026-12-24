// CleanKarachi smoke/E2E test against a running server (default http://127.0.0.1:3210)
const BASE = process.env.BASE_URL || "http://127.0.0.1:3210";
let pass = 0, fail = 0;
const check = (name, cond, extra = "") => { if (cond) { pass++; console.log(`  PASS ${name}`); } else { fail++; console.log(`  FAIL ${name} ${extra}`); } };

async function call(path, { method = "GET", body, cookie } = {}) {
  const res = await fetch(BASE + path, { method, headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = { raw: text }; }
  const setCookie = res.headers.get("set-cookie");
  return { status: res.status, json, data: json.data, cookie: setCookie ? setCookie.split(";")[0] : cookie, text };
}
const login = async (email, password) => { const r = await call("/api/auth/login", { method: "POST", body: { email, password } }); return r; };

console.log(`CleanKarachi smoke test → ${BASE}`);

// Public pages
for (const p of ["/", "/about", "/mission", "/how-it-works", "/impact", "/report-waste", "/live-map", "/waste-management", "/segregation-guide", "/recycling-guide", "/recycling-centers", "/campaigns", "/tree-plantation", "/urban-cooling", "/air-quality", "/heat-monitoring", "/awareness", "/community", "/volunteer", "/contact", "/faq", "/login", "/register", "/forgot-password", "/reset-password", "/privacy", "/terms", "/accessibility", "/manifest.webmanifest", "/sitemap.xml", "/robots.txt"]) {
  const r = await fetch(BASE + p);
  check(`GET ${p} 200`, r.status === 200, `got ${r.status}`);
}
const nf = await fetch(BASE + "/this-page-does-not-exist");
check("custom 404", nf.status === 404);

// Public APIs
const stats = await call("/api/stats");
check("stats DB-backed", stats.status === 200 && typeof stats.data.totalReports === "number");
const guides = await call("/api/guides");
check("recycling guides seeded", guides.data.items.length >= 10);
const centers = await call("/api/centers");
check("no invented recycling centers (verified only)", centers.data.items.every((c) => c.verified));
const env = await call("/api/environment");
check("environment real-or-honest-unavailable", env.status === 200 && (env.data.available ? typeof env.data.temperature === "number" || env.data.usAqi != null : !!env.data.message), JSON.stringify(env.data).slice(0, 200));
console.log(`  INFO environment: available=${env.data.available} temp=${env.data.temperature} usAqi=${env.data.usAqi} pm25=${env.data.pm25}`);
const ai = await call("/api/ai/chat", { method: "POST", body: { message: "How do I recycle plastic?" } });
check("EcoAI answers (basic mode ok)", ai.status === 200 && ai.data.reply.length > 20, JSON.stringify(ai.json).slice(0, 200));
console.log(`  INFO EcoAI mode=${ai.data.mode}`);
const aiHi = await call("/api/ai/chat", { method: "POST", body: { message: "hi", conversationId: null, history: [{ role: "assistant", content: "Assalam-o-Alaikum!" }, { role: "user", content: "hi" }] } });
check("EcoAI widget first message 'hi' (conversationId null) friendly 200", aiHi.status === 200 && aiHi.data.reply.length > 20 && !/could not answer|Please type a question/i.test(aiHi.data.reply), JSON.stringify(aiHi.json).slice(0, 200));
const aiSalam = await call("/api/ai/chat", { method: "POST", body: { message: "salam", conversationId: null, history: [] } });
check("EcoAI 'salam' friendly 200", aiSalam.status === 200 && aiSalam.data.reply.length > 20, JSON.stringify(aiSalam.json).slice(0, 200));
const aiEmpty = await call("/api/ai/chat", { method: "POST", body: { message: "   ", conversationId: null, history: [] } });
check("EcoAI empty message graceful 422", aiEmpty.status === 422);
const aiAqi = await call("/api/ai/chat", { method: "POST", body: { message: "What is the AQI right now?" } });
check("EcoAI does not invent AQI", !/\bAQI is \d+/.test(aiAqi.data.reply));
const suggest = await call("/api/ai/suggest", { method: "POST", body: { text: "plastic bottles dumped near drain" } });
check("AI category suggestion", !!suggest.data.category);

// Auth negatives
check("unauth report create 401", (await call("/api/reports", { method: "POST", body: { title: "Test report title", description: "Test description here", category: "Garbage Piles", area: "Saddar" } })).status === 401);
check("wrong password 401", (await login("citizen@cleankarachi.demo", "wrong-password")).status === 401);

// Full workflow: citizen → authority → team → verify → resolved → notification + rewards
const citizen = await login(process.env.DEMO_CITIZEN_EMAIL||"citizen@cleankarachi.demo", process.env.DEMO_CITIZEN_PASSWORD||"Citizen@123");
check("citizen login", citizen.status === 200 && citizen.data.user.role === "citizen");
const authority = await login(process.env.DEMO_AUTHORITY_EMAIL||"authority@cleankarachi.demo", process.env.DEMO_AUTHORITY_PASSWORD||"Authority@123");
check("authority login", authority.status === 200);
const team = await login(process.env.DEMO_TEAM_EMAIL||"team@cleankarachi.demo", process.env.DEMO_TEAM_PASSWORD||"Team@12345");
check("team login", team.status === 200);
const admin = await login(process.env.DEMO_ADMIN_EMAIL||"admin@cleankarachi.demo", process.env.DEMO_ADMIN_PASSWORD||"Admin@12345");
check("admin login", admin.status === 200);
const org = await login(process.env.DEMO_ORG_EMAIL||"org@cleankarachi.demo", process.env.DEMO_ORG_PASSWORD||"Org@123456");
check("org login (verified sample org)", org.status === 200);

const created = await call("/api/reports", { method: "POST", cookie: citizen.cookie, body: { title: "Smoke test garbage pile", description: "Smoke test: garbage pile blocking the footpath near the market.", category: "Garbage Piles", severity: "High", area: "Saddar", landmark: "Smoke test landmark", lat: 24.862, lng: 67.011, images: [] } });
check("citizen creates report with unique ID", created.status === 201 && /^CK-/.test(created.data.report.reportId), JSON.stringify(created.json).slice(0, 200));
const reportId = created.data.report._id;

// RBAC negatives
check("citizen cannot change report status (403)", (await call(`/api/reports/${reportId}`, { method: "PATCH", cookie: citizen.cookie, body: { action: "approve" } })).status === 403);
check("team cannot verify own evidence (403)", (await call(`/api/reports/${reportId}`, { method: "PATCH", cookie: team.cookie, body: { action: "verify" } })).status === 403);
check("citizen cannot access analytics (403)", (await call("/api/analytics", { cookie: citizen.cookie })).status === 403);
check("unauth analytics 401", (await call("/api/analytics")).status === 401);

check("authority review", (await call(`/api/reports/${reportId}`, { method: "PATCH", cookie: authority.cookie, body: { action: "review" } })).data.report.status === "Under Review");
check("authority approve", (await call(`/api/reports/${reportId}`, { method: "PATCH", cookie: authority.cookie, body: { action: "approve" } })).data.report.status === "Approved");
const teams = await call("/api/teams", { cookie: authority.cookie });
check("teams list for authority", teams.data.items.length >= 1);
const teamId = teams.data.items[0]._id;
const assigned = await call(`/api/reports/${reportId}`, { method: "PATCH", cookie: authority.cookie, body: { action: "assign", teamId, priority: "High", note: "Smoke test assignment" } });
check("authority assigns team + creates task", assigned.data.report.status === "Assigned" && !!assigned.data.task._id);
const taskId = assigned.data.task._id;

check("team sees assigned task", (await call("/api/tasks?limit=50", { cookie: team.cookie })).data.items.some((t) => t._id === taskId));
check("team starts task", (await call(`/api/tasks/${taskId}`, { method: "PATCH", cookie: team.cookie, body: { action: "start" } })).data.task.status === "In Progress");
const evidence = await call(`/api/tasks/${taskId}`, { method: "PATCH", cookie: team.cookie, body: { action: "evidence", notes: "Site cleared (smoke test)", quantityKg: 42, disposalInfo: "Authorized landfill", images: ["data:image/png;base64,iVBORw0KGgo="] } });
check("team submits evidence", evidence.data.task.status === "Evidence Submitted", JSON.stringify(evidence.json).slice(0, 200));
const detail = await call(`/api/reports/${reportId}`, { cookie: citizen.cookie });
check("report awaiting verification + history", detail.data.report.status === "Awaiting Verification" && detail.data.history.length >= 5);
const verified = await call(`/api/reports/${reportId}`, { method: "PATCH", cookie: authority.cookie, body: { action: "verify", note: "Evidence verified (smoke test)" } });
check("authority verifies → Resolved", verified.data.report.status === "Resolved");

const notifs = await call("/api/notifications", { cookie: citizen.cookie });
check("citizen notified of resolution", notifs.data.items.some((n) => /Resolved/.test(n.title + n.message)));
const rewards = await call("/api/rewards", { cookie: citizen.cookie });
check("citizen reward points awarded once", rewards.data.points >= 50 && rewards.data.transactions.some((t) => t.reason.includes("resolved")));
check("notification mark-all-read", (await call("/api/notifications", { method: "PATCH", cookie: citizen.cookie, body: { all: true } })).status === 200);
check("unread counter clears", (await call("/api/notifications", { cookie: citizen.cookie })).data.unread === 0);

// Campaigns + volunteer + org gate
const campaigns = await call("/api/campaigns?limit=10");
check("campaigns listed", campaigns.data.items.length >= 1);
const campaignId = campaigns.data.items[0]._id;
const reg = await call(`/api/campaigns/${campaignId}`, { method: "PATCH", cookie: citizen.cookie, body: { action: "register" } });
check("citizen registers for campaign", reg.status === 200 || reg.status === 409);
const newCitizen = await call("/api/auth/register", { method: "POST", body: { name: "Smoke Citizen", email: `smoke-${Date.now()}@example.com`, password: "Smoke@123", area: "Clifton" } });
check("public registration creates citizen only", newCitizen.status === 201 && newCitizen.data.user.role === "citizen");
const newOrg = await call("/api/auth/register", { method: "POST", body: { name: "Smoke Org Admin", email: `smoke-org-${Date.now()}@example.com`, password: "Smoke@123", accountType: "organization", organizationName: "Smoke Test Foundation" } });
check("org registration pending verification", newOrg.status === 201 && newOrg.data.user.role === "organization");
const orgCampaign = await call("/api/campaigns", { method: "POST", cookie: newOrg.cookie, body: { title: "Smoke Org Cleanup", type: "Neighborhood Cleanup", description: "Should be blocked until verified.", location: "Clifton", area: "Clifton", date: new Date(Date.now() + 864e5).toISOString() } });
check("unverified org cannot create campaign (403)", orgCampaign.status === 403, `got ${orgCampaign.status}`);
const verifiedOrgCampaign = await call("/api/campaigns", { method: "POST", cookie: org.cookie, body: { title: `Smoke Verified Cleanup ${Date.now()}`, type: "Beach Cleanup", description: "Created by verified sample organization for smoke testing.", location: "Clifton Beach", area: "Clifton", date: new Date(Date.now() + 7 * 864e5).toISOString(), capacity: 50 } });
check("verified org creates campaign (pending approval)", verifiedOrgCampaign.status === 201 && verifiedOrgCampaign.data.campaign.status === "Pending Approval");
const approveCampaign = await call(`/api/campaigns/${verifiedOrgCampaign.data.campaign._id}`, { method: "PATCH", cookie: authority.cookie, body: { action: "approve" } });
check("authority approves campaign", approveCampaign.data.campaign.status === "Approved");

// Volunteer profile, collection request, contact
check("volunteer profile save", (await call("/api/volunteers", { method: "POST", cookie: citizen.cookie, body: { skills: ["Photography"], interests: ["Beach cleanup"], availability: "Weekends", area: "Clifton" } })).status === 200);
check("collection request create", (await call("/api/collection-requests", { method: "POST", cookie: citizen.cookie, body: { material: "Plastic", quantityKg: 10, area: "Clifton" } })).status === 201);
check("contact message", (await call("/api/contact", { method: "POST", body: { name: "Smoke Tester", email: "smoke@example.com", subject: "Smoke test", message: "Hello CleanKarachi smoke test." } })).status === 201);

// Analytics + CSV + admin
const analytics = await call("/api/analytics", { cookie: authority.cookie });
check("analytics real aggregates", analytics.status === 200 && analytics.data.total >= 1 && Array.isArray(analytics.data.byCategory));
const csv = await fetch(BASE + "/api/analytics?format=csv", { headers: { cookie: authority.cookie } });
check("CSV export", csv.status === 200 && (await csv.text()).includes("total"));
check("admin users list", (await call("/api/admin/users?limit=5", { cookie: admin.cookie })).data.items.length >= 5);
check("citizen blocked from admin users (403)", (await call("/api/admin/users", { cookie: citizen.cookie })).status === 403);
check("admin audit logs", (await call("/api/admin/audit?limit=5", { cookie: admin.cookie })).data.items.length >= 1);
const content = await call("/api/admin/content", { method: "POST", cookie: admin.cookie, body: { type: "announcement", title: `Smoke announcement ${Date.now()}`, body: "Published by smoke test via CMS.", published: true } });
check("admin CMS create", content.status === 200);
check("CMS content public", (await call("/api/content?type=announcement")).data.items.some((i) => i.title.includes("Smoke announcement")));
check("search works", (await call("/api/search?q=plastic")).data.items.length >= 1);
check("forgot password honest state", (await call("/api/auth/forgot", { method: "POST", body: { email: "citizen@cleankarachi.demo" } })).status === 200);
check("logout", (await call("/api/auth/logout", { method: "POST", cookie: citizen.cookie })).status === 200);

console.log(`\nRESULT: ${pass} passed, ${fail} failed, ${pass + fail} total`);
process.exit(fail ? 1 : 0);
