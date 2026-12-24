import { GUIDES } from "./seed-data.js";
import { REPORT_CATEGORIES } from "./constants.js";

const SYSTEM = `You are EcoAI, the environmental assistant for CleanKarachi (Clean & Cool). Answer in the user's language, in simple words. Help with waste segregation, recycling, reporting, campaigns, urban cooling and awareness. NEVER invent AQI, weather or measurement values. NEVER approve reports, verify evidence or mark anything resolved. Label suggestions as guidance, not verified facts. Keep answers concise.`;

export function greetingReply(q) {
  const s = ` ${(q || "").toLowerCase().replace(/[!.,?]+/g, " ").replace(/\s+/g, " ").trim()} `;
  const romanUrdu = /\b(salam|assalam|asalam|walaikum|shukriya|theek hai|thik hai|kaise ho|kese ho|kya haal|kia haal|acha|achha|ji|jan)\b/.test(s);
  if (/\b(thanks|thank you|shukriya|jazakallah|jazak allah)\b/.test(s)) return romanUrdu
    ? "Bohat shukriya! Khushi hui madad karke. Recycling, garbage report, campaigns ya Karachi ki hawa ke baare mein kuch aur poochna ho to bata dein."
    : "You are most welcome! Happy to help. Ask me anything about recycling, reporting garbage, cleanup campaigns or Karachi's air.";
  if (/\b(hi|hello|hey|salam|assalam|asalam|walaikum|good morning|good afternoon|good evening|kaise ho|kese ho|kya haal|kia haal)\b/.test(s) && s.trim().split(" ").length <= 6) return romanUrdu
    ? "Walaikum Assalam! Main EcoAI hoon, CleanKarachi ka environmental assistant. Waste segregation, recycling, garbage report, campaigns ya urban cooling — jo poochna ho, pooch lein."
    : "Hello! I am EcoAI, CleanKarachi's environmental assistant. Ask me about waste segregation, recycling, reporting garbage, cleanup campaigns or urban cooling.";
  if (/^\s*(ok|okay|theek hai|thik hai|acha|achha|ji|yes|haan|han|great|nice|cool)\s*$/.test(s)) return romanUrdu
    ? "Theek hai! Jab chahein, recycling, garbage report ya campaign ke baare mein pooch lein — main yahin hoon."
    : "Great! Whenever you are ready, ask me about recycling, reporting garbage or joining a cleanup campaign.";
  return null;
}

export function basicAnswer(q) {
  const greet = greetingReply(q);
  if (greet) return greet;
  const s = q.toLowerCase();
  const guide = GUIDES.find((g) => s.includes(g.material.toLowerCase()));
  if (guide) return `${guide.title}: ${guide.summary}. ${guide.instructions.join(" ")} (Basic mode guidance from CleanKarachi recycling guides.)`;
  if (/report|garbage|complaint|dump/.test(s)) return "To report waste: sign in as a citizen, open Report Waste, add a title, category, photo and map pin, then submit. You get a unique report ID to track progress. An authority reviews it, assigns a collection team, and verifies evidence before it is marked Resolved.";
  if (/aqi|air quality|pollution level/.test(s)) return "I cannot invent air quality values. Open the Air Quality page for live Open-Meteo readings for Karachi with source and update time.";
  if (/temperature|weather|heat|hot/.test(s)) return "For live temperature, open Heat Monitoring — it shows real Open-Meteo weather for Karachi. To stay safe in heat: drink water, avoid midday sun, seek shade, and check on elderly neighbours.";
  if (/tree|plant|cool/.test(s)) return "Tree plantation and urban cooling initiatives are listed on the Tree Plantation and Urban Cooling pages. Join an approved campaign to volunteer; verified tree counts only rise after authority verification.";
  if (/campaign|volunteer|cleanup/.test(s)) return "Open Cleanup Campaigns to see approved events and register as a volunteer. Verified attendance earns reward points in your dashboard.";
  if (/reward|point|badge/.test(s)) return "Reward points are awarded by the server only for verified contributions, such as a resolved report or verified campaign attendance. Check Rewards in your citizen dashboard.";
  if (/recycl|segregat|plastic|paper|glass|metal|battery|e-waste/.test(s)) return "Segregate waste into organic, recyclable (plastic, paper, cardboard, glass, metal) and residual. Rinse containers, keep paper dry, and hand batteries/e-waste only to authorized handlers. See the Recycling Guide for material-by-material instructions.";
  return "I am EcoAI in Basic mode (no AI key configured). I can help with waste segregation, recycling, reporting garbage, campaigns, volunteering, rewards and urban cooling. Try asking: \"How do I recycle plastic?\" or \"How do I report garbage?\"";
}

export function suggestCategory(text) {
  const s = (text || "").toLowerCase();
  const rules = [
    ["Overflowing Bins", /bin|overflow/], ["Illegal Dumping", /dump|illegal|plot/], ["Plastic Pollution", /plastic|bottle|bag/],
    ["Blocked Collection Point", /blocked|collection point|drain/], ["Construction Waste", /construction|rubble|concrete|debris|tiles/],
    ["Street Litter", /litter|footpath|bus stop/], ["Dirty Public Space", /park|public|dirty|ground/], ["Garbage Piles", /pile|heap|garbage/],
  ];
  const hit = rules.find(([, re]) => re.test(s));
  return { category: hit ? hit[0] : "Other Environmental Concern", confidence: hit ? "suggested" : "low", options: REPORT_CATEGORIES };
}

export async function askEcoAI(messages) {
  const key = process.env.OPENROUTER_API_KEY;
  const last = messages[messages.length - 1]?.content || "";
  const fallback = () => greetingReply(last) || basicAnswer(last);
  if (!key) return { reply: fallback(), mode: "basic" };
  const models = (process.env.OPENROUTER_MODELS || "meta-llama/llama-3.3-70b-instruct:free,google/gemma-3-27b-it:free,qwen/qwen3-235b-a22b:free").split(",");
  let providerStatus = null;
  for (const model of models) {
    const name = model.trim();
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST", signal: AbortSignal.timeout(25000),
          headers: { authorization: `Bearer ${key}`, "content-type": "application/json", "x-title": "CleanKarachi EcoAI" },
          body: JSON.stringify({ model: name, messages: [{ role: "system", content: SYSTEM }, ...messages.slice(-10)], max_tokens: 1200 }),
        });
        if (!r.ok) {
          providerStatus = r.status;
          let detail = "";
          try { const e = await r.json(); detail = String(e?.error?.message || e?.error?.code || "").slice(0, 200); } catch {}
          console.error(`[EcoAI] OpenRouter model=${name} status=${r.status}${detail ? ` error=${detail}` : ""}`);
          break;
        }
        const j = await r.json();
        const reply = j.choices?.[0]?.message?.content;
        if (reply) return { reply, mode: "ai", model: name };
        providerStatus = r.status;
        console.error(`[EcoAI] OpenRouter model=${name} status=${r.status} error=empty-reply attempt=${attempt + 1}`);
      } catch (e) {
        providerStatus = providerStatus || "network";
        console.error(`[EcoAI] OpenRouter model=${name} status=network error=${String(e?.name || "fetch-failed").slice(0, 100)}`);
      }
    }
  }
  return { reply: fallback(), mode: "basic-fallback", providerStatus };
}
