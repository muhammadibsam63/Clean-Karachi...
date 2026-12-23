// Seeds demo accounts, categories, guides, FAQs and labelled sample data.
// With MONGODB_URI set it seeds Atlas; otherwise it verifies the local demo DB boots.
process.env.AUTH_SECRET ||= "seed-check";
const { db } = await import("../lib/db.js");
await db();
console.log("Seed complete: demo role accounts, waste categories, guides, FAQs, sample reports/campaigns/initiative.");
process.exit(0);
