export default function sitemap() {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3210";
  const paths = ["", "/about", "/mission", "/how-it-works", "/impact", "/report-waste", "/live-map", "/waste-management", "/segregation-guide", "/recycling-guide", "/recycling-centers", "/campaigns", "/tree-plantation", "/urban-cooling", "/air-quality", "/heat-monitoring", "/awareness", "/community", "/volunteer", "/contact", "/faq", "/login", "/register", "/privacy", "/terms", "/accessibility"];
  return paths.map((p) => ({ url: `${base}${p}`, lastModified: new Date(), changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 }));
}
