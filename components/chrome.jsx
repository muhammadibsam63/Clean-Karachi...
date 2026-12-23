"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLeaf, faBars, faXmark, faMagnifyingGlass, faBell, faChevronDown, faRightFromBracket, faGauge, faLocationDot, faPhone, faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp, faInstagram } from "@fortawesome/free-brands-svg-icons";
import { api, useToast } from "./ui";
import { ROLE_HOME, ROLE_LABELS } from "@/lib/constants";

export const Logo = () => (
  <Link href="/" className="flex items-center gap-2.5" aria-label="CleanKarachi home">
    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold text-lg text-ink shadow-gold"><FontAwesomeIcon icon={faLeaf} /></span>
    <span className="leading-tight">
      <span className="font-display block text-lg font-extrabold tracking-tight">Clean<span className="text-gold">Karachi</span></span>
      <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-mute">Clean &amp; Cool</span>
    </span>
  </Link>
);

const MORE = [["How It Works", "/how-it-works"], ["Environmental Impact", "/impact"], ["Waste Management", "/waste-management"], ["Segregation Guide", "/segregation-guide"], ["Recycling Guide", "/recycling-guide"], ["Recycling Centers", "/recycling-centers"], ["Tree Plantation", "/tree-plantation"], ["Urban Cooling", "/urban-cooling"], ["Air Quality", "/air-quality"], ["Heat Monitoring", "/heat-monitoring"], ["Awareness", "/awareness"], ["Volunteer", "/volunteer"], ["FAQ", "/faq"], ["Contact", "/contact"]];

export function Navbar() {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [unread, setUnread] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname(); const router = useRouter(); const toast = useToast();
  const timer = useRef(null);

  useEffect(() => { api("/api/auth/me").then((d) => setUser(d.user)).catch(() => {}); }, [pathname]);
  useEffect(() => {
    if (!user) return;
    const load = () => api("/api/notifications").then((d) => setUnread(d.unread)).catch(() => {});
    load(); const i = setInterval(load, 30000); return () => clearInterval(i);
  }, [user]);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 24); f(); window.addEventListener("scroll", f); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => { setOpen(false); setMore(false); setSearchOpen(false); }, [pathname]);

  const onSearch = (v) => {
    setQuery(v); clearTimeout(timer.current);
    if (v.trim().length < 2) { setResults([]); return; }
    timer.current = setTimeout(() => api(`/api/search?q=${encodeURIComponent(v)}`).then((d) => setResults(d.items)).catch(() => setResults([])), 300);
  };
  const logout = async () => { try { await api("/api/auth/logout", { method: "POST" }); setUser(null); toast("Signed out successfully."); router.push("/"); router.refresh(); } catch (e) { toast(e.message, "error"); } };

  const links = [["Home", "/"], ["About", "/about"], ["Features", "/#features"], ["Services", "/waste-management"], ["Campaigns", "/campaigns"], ["Live Map", "/live-map"], ["Community", "/community"]];
  return (
    <header className={`fixed inset-x-0 top-0 z-[100] transition-all ${scrolled ? "border-b border-line bg-ink/95 shadow-card backdrop-blur" : "bg-ink/80 backdrop-blur"}`}>
      <div className="mx-auto flex h-[68px] max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="ml-4 hidden items-center gap-1 xl:flex" aria-label="Main">
          {links.map(([label, href]) => (
            <Link key={label} href={href} className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:text-goldbright ${pathname === href ? "text-gold" : "text-sub"}`}>{label}</Link>
          ))}
          <div className="relative">
            <button onClick={() => setMore(!more)} className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-sub hover:text-goldbright">More <FontAwesomeIcon icon={faChevronDown} className="text-[10px]" /></button>
            {more && (
              <div className="fade-up absolute left-0 top-full mt-2 grid w-[420px] grid-cols-2 gap-1 rounded-2xl border border-line bg-card p-3 shadow-card">
                {MORE.map(([label, href]) => <Link key={href} href={href} className="rounded-lg px-3 py-2 text-sm text-sub hover:bg-ink2 hover:text-goldbright">{label}</Link>)}
              </div>
            )}
          </div>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button aria-label="Search" onClick={() => setSearchOpen(!searchOpen)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-ink2 text-sub hover:border-gold hover:text-gold"><FontAwesomeIcon icon={faMagnifyingGlass} /></button>
          {user && (
            <Link href={`${ROLE_HOME[user.role]}?tab=notifications`} aria-label="Notifications" className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-ink2 text-sub hover:border-gold hover:text-gold">
              <FontAwesomeIcon icon={faBell} />
              {unread > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-ink">{unread}</span>}
            </Link>
          )}
          {user ? (
            <>
              <Link href={ROLE_HOME[user.role]} className="btn-gold hidden !px-4 !py-2.5 text-sm sm:inline-flex"><FontAwesomeIcon icon={faGauge} /> {ROLE_LABELS[user.role]}</Link>
              <button onClick={logout} aria-label="Sign out" className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-ink2 text-sub hover:border-danger hover:text-danger"><FontAwesomeIcon icon={faRightFromBracket} /></button>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-sub hover:text-goldbright sm:block">Login</Link>
              <Link href="/register" className="btn-gold hidden !px-4 !py-2.5 text-sm sm:inline-flex">Register</Link>
            </>
          )}
          <button aria-label="Menu" onClick={() => setOpen(!open)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-ink2 text-sub xl:hidden"><FontAwesomeIcon icon={open ? faXmark : faBars} /></button>
        </div>
      </div>
      {searchOpen && (
        <div className="border-t border-line bg-ink2 px-4 py-4">
          <div className="mx-auto max-w-3xl">
            <input autoFocus value={query} onChange={(e) => onSearch(e.target.value)} placeholder="Search reports, campaigns, recycling centers, guides…" className="input" aria-label="Search CleanKarachi" />
            {results.length > 0 && (
              <div className="mt-3 divide-y divide-line rounded-xl border border-line bg-card">
                {results.map((r, i) => (
                  <Link key={i} href={r.href} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-ink2">
                    <span className="badge badge-gold">{r.kind}</span><span className="flex-1 text-paper">{r.title}</span><span className="text-mute">{r.sub}</span>
                  </Link>
                ))}
              </div>
            )}
            {query.trim().length >= 2 && results.length === 0 && <p className="mt-3 text-sm text-mute">No results for “{query}”.</p>}
          </div>
        </div>
      )}
      {open && (
        <nav className="max-h-[80vh] overflow-y-auto border-t border-line bg-ink px-4 py-4 xl:hidden" aria-label="Mobile">
          <div className="grid grid-cols-2 gap-1">
            {[...links, ...MORE].map(([label, href]) => (
              <Link key={href + label} href={href} className="rounded-lg px-3 py-2.5 text-sm font-medium text-sub hover:bg-ink2 hover:text-goldbright">{label}</Link>
            ))}
          </div>
          <div className="mt-4 flex gap-3">
            {user ? <Link href={ROLE_HOME[user.role]} className="btn-gold flex-1 justify-center">My Dashboard</Link>
              : <><Link href="/login" className="btn-ghost flex-1 justify-center">Login</Link><Link href="/register" className="btn-gold flex-1 justify-center">Register</Link></>}
          </div>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  const cols = [
    ["Platform", [["Report Waste", "/report-waste"], ["Live Garbage Map", "/live-map"], ["Cleanup Campaigns", "/campaigns"], ["Community", "/community"], ["Volunteer", "/volunteer"]]],
    ["Environment", [["Air Quality", "/air-quality"], ["Heat Monitoring", "/heat-monitoring"], ["Tree Plantation", "/tree-plantation"], ["Urban Cooling", "/urban-cooling"], ["Recycling Centers", "/recycling-centers"]]],
    ["Learn", [["How It Works", "/how-it-works"], ["Segregation Guide", "/segregation-guide"], ["Recycling Guide", "/recycling-guide"], ["Awareness", "/awareness"], ["FAQ", "/faq"]]],
    ["Company", [["About", "/about"], ["Our Mission", "/mission"], ["Environmental Impact", "/impact"], ["Contact", "/contact"], ["Accessibility", "/accessibility"]]],
  ];
  return (
    <footer className="border-t border-line bg-ink2">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-sub">Cleaner Streets. Cooler Communities. One connected platform for citizens, collection teams, municipal authorities and environmental organizations across Karachi.</p>
          <div className="mt-5 space-y-2 text-sm text-sub">
            <p><FontAwesomeIcon icon={faLocationDot} className="mr-2 text-gold" /> Karachi, Sindh, Pakistan</p>
            <p><FontAwesomeIcon icon={faEnvelope} className="mr-2 text-gold" /> <a className="hover:text-goldbright" href="mailto:muhammadibsam63@gmail.com">muhammadibsam63@gmail.com</a></p>
            <p><FontAwesomeIcon icon={faWhatsapp} className="mr-2 text-gold" /> <a className="hover:text-goldbright" href="https://wa.me/923228742404" target="_blank" rel="noreferrer">+92 322 8742404</a></p>
            <p><FontAwesomeIcon icon={faInstagram} className="mr-2 text-gold" /> <a className="hover:text-goldbright" href="https://instagram.com/muhammad_ibsam_09" target="_blank" rel="noreferrer">@muhammad_ibsam_09</a></p>
          </div>
        </div>
        {cols.map(([title, links]) => (
          <div key={title}>
            <h4 className="font-display mb-4 text-sm font-bold uppercase tracking-wider text-paper">{title}</h4>
            <ul className="space-y-2.5 text-sm">
              {links.map(([label, href]) => <li key={href}><Link href={href} className="text-sub transition hover:text-goldbright">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-mute sm:px-6">
          <span>© {new Date().getFullYear()} CleanKarachi — Clean &amp; Cool. Cleaner Streets. Cooler Communities.</span>
          <span className="flex gap-5"><Link href="/privacy" className="hover:text-goldbright">Privacy Policy</Link><Link href="/terms" className="hover:text-goldbright">Terms &amp; Conditions</Link><Link href="/accessibility" className="hover:text-goldbright">Accessibility</Link></span>
        </div>
      </div>
    </footer>
  );
}
