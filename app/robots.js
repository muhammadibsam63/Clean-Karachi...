export default function robots() {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3210";
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/citizen", "/team", "/authority", "/organization"] }, sitemap: `${base}/sitemap.xml` };
}
