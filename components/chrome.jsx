"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLeaf, faBars, faXmark, faMagnifyingGlass, faBell, faChevronDown, faRightFromBracket, faGauge, faLocationDot, faEnvelope, faArrowRight, faArrowUp } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp, faInstagram } from "@fortawesome/free-brands-svg-icons";
import { api, useToast } from "./ui";
import { Magnetic } from "./motion";
import { ROLE_HOME, ROLE_LABELS } from "@/lib/constants";

/* CLEAN KARACHI — ONYX GOLD chrome (STREAM A).
   All existing links, search (/api/search), notifications and
   auth logic preserved; presentation rebuilt. */

export const Logo = () => (
  <Link href="/" className="group flex shrink-0 items-center gap-3" aria-label="CleanKarachi home" data-cursor>
    <span className="relative flex h-11 w-11 items-center justify-center border border-gold/60 text-[17px] text-gold transition group-hover:bg-gold group-hover:text-ink">
      <FontAwesomeIcon icon={faLeaf} />
      <span className="absolute -bottom-px -right-px h-2 w-2 border-b border-r border-goldbright" aria-hidden="true" />
    </span>
    <span className="leading-none">
      <span className="font-display block text-[19px] font-bold uppercase tracking-[0.06em] text-paper">
        Clean<span className="text-metallic">Karachi</span>
      </span>
      <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.42em] text-mute">Clean &amp; Cool</span>
    </span>
  </Link>
);

const MORE = [["How It Works", "/how-it-works"], ["Environmental Impact", "/impact"], ["Waste Management", "/waste-management"], ["Segregation Guide", "/segregation-guide"], ["Recycling Guide", "/recycling-guide"], ["Recycling Centers", "/recycling-centers"], ["Tree Plantation", "/tree-plantation"], ["Urban Cooling", "/urban-cooling"], ["Air Quality", "/air-quality"], ["Heat Monitoring", "/heat-monitoring"], ["Awareness", "/awareness"], ["Volunteer", "/volunteer"], ["FAQ", "/faq"], ["Contact", "/contact"]];
const LINKS = [["Home", "/"], ["About", "/about"], ["Features", "/#features"], ["Services", "/waste-management"], ["Campaigns", "/campaigns"], ["Live Map", "/live-map"], ["Community", "/community"]];
const QUICK = [["Report Waste", "/report-waste"], ["Live Map", "/live-map"], ["Campaigns", "/campaigns"], ["Air Quality", "/air-quality"], ["Recycling Centers", "/recycling-centers"], ["Volunteer", "/volunteer"]];

const iconBtn = "relative flex h-10 w-10 items-center justify-center border border-line bg-ink2/70 text-sub transition hover:border-gold hover:text-gold";

export function Navbar() {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [unread, setUnread] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname(); const router = useRouter(); const toast = useToast();
  const timer = useRef(null);
  const moreRef = useRef(null);

  useEffect(() => { api("/api/auth/me").then((d) => setUser(d.user)).catch(() => {}); }, [pathname]);
  useEffect(() => {
    if (!user) return;
    const load = () => api("/api/notifications").then((d) => setUnread(d.unread)).catch(() => {});
    load(); const i = setInterval(load, 30000); return () => clearInterval(i);
  }, [user]);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => { setOpen(false); setMore(false); setSearchOpen(false); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open ]);
  useEffect(() => {
    const onDoc = (e) => { if (moreRef.current && !moreRef.current.contains(e.target)) setMore(false); };
    const onKey = (e) => { if (e.key === "Escape") { setMore(false); setSearchOpen(false); setOpen(false); } };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, []);

  const onSearch = (v) => {
    setQuery(v); clearTimeout(timer.current);
    if (v.trim().length < 2) { setResults([]); setSearching(false); return; }
    setSearching(true);
    timer.current = setTimeout(() => {
      api(`/api/search?q=${encodeURIComponent(v)}`)
        .then((d) => setResults(d.items))
        .catch(() => setResults([]))
        .finally(() => setSearching(false));
    }, 300);
  };
  const logout = async () => { try { await api("/api/auth/logout", { method: "POST" }); setUser(null); toast("Signed out successfully."); router.push("/"); router.refresh(); } catch (e) { toast(e.message, "error"); } };
  const solid = scrolled || searchOpen || open;

  return (
    <header className={`fixed inset-x-0 top-0 z-[100] transition-all duration-500 ${solid ? "border-b border-line bg-ink/90 shadow-card backdrop-blur-xl" : "bg-gradient-to-b from-ink/85 via-ink/40 to-transparent"}`}>
      <div className="mx-auto flex h-[72px] max-w-site items-center gap-4 px-4 sm:px-6 lg:px-10">
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 xl:flex" aria-label="Main">
          {LINKS.map(([label, href]) => (
            <Link key={label} href={href} data-active={pathname === href}
              className={`link-underline px-3 py-2 font-manrope text-[13px] font-bold uppercase tracking-[0.12em] transition hover:text-goldbright ${pathname === href ? "text-gold" : "text-sub"}`}>
              {label}
            </Link>
          ))}
          <div className="relative" ref={moreRef}>
            <button onClick={() => setMore(!more)} aria-expanded={more}
              className={`flex items-center gap-1.5 px-3 py-2 font-manrope text-[13px] font-bold uppercase tracking-[0.12em] transition hover:text-goldbright ${more ? "text-gold" : "text-sub"}`}>
              More <FontAwesomeIcon icon={faChevronDown} className={`text-[9px] transition-transform duration-300 ${more ? "rotate-180" : ""}`} />
            </button>
            <div className={`absolute left-0 top-full mt-3 w-[440px] origin-top-left border border-line bg-ink2/95 p-2 shadow-card backdrop-blur-xl transition-all duration-300 ${more ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"}`}>
              <div className="gold-line mx-2 mb-2" aria-hidden="true" />
              <div className="grid grid-cols-2">
                {MORE.map(([label, href], i) => (
                  <Link key={href} href={href}
                    className="group flex items-center gap-2.5 px-3 py-2.5 text-sm text-sub transition hover:bg-gold/[0.06] hover:text-goldbright">
                    <span className="index-num">{String(i + 1).padStart(2, "0")}</span>{label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button aria-label="Search" aria-expanded={searchOpen} onClick={() => setSearchOpen(!searchOpen)} className={iconBtn}>
            <FontAwesomeIcon icon={searchOpen ? faXmark : faMagnifyingGlass} />
          </button>
          {user && (
            <Link href={`${ROLE_HOME[user.role]}?tab=notifications`} aria-label="Notifications" className={iconBtn}>
              <FontAwesomeIcon icon={faBell} />
              {unread > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-extrabold text-ink">{unread}</span>}
            </Link>
          )}
          {user ? (
            <>
              <Magnetic className="hidden sm:inline-block">
                <Link href={ROLE_HOME[user.role]} className="btn-gold !px-4 !py-2.5 text-sm"><FontAwesomeIcon icon={faGauge} /> {ROLE_LABELS[user.role]}</Link>
              </Magnetic>
              <button onClick={logout} aria-label="Sign out" className={`${iconBtn} hover:!border-danger hover:!text-danger`}><FontAwesomeIcon icon={faRightFromBracket} /></button>
            </>
          ) : (
            <>
              <Link href="/login" className="link-underline hidden px-3 py-2.5 font-manrope text-[13px] font-bold uppercase tracking-[0.12em] text-sub transition hover:text-goldbright sm:block">Login</Link>
              <Magnetic className="hidden sm:inline-block">
                <Link href="/register" className="btn-gold !px-5 !py-2.5 text-sm">Register</Link>
              </Magnetic>
            </>
          )}
          <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className={`${iconBtn} xl:hidden`}>
            <FontAwesomeIcon icon={open ? faXmark : faBars} />
          </button>
        </div>
      </div>

      {/* Search overlay — real /api/search results */}
      <div className={`overflow-hidden border-line transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${searchOpen ? "max-h-[70vh] border-t opacity-100" : "max-h-0 opacity-0"}`}>
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          <p className="eyebrow mb-4">Search the city</p>
          <div className="relative">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gold" />
            {searchOpen && (
              <input autoFocus value={query} onChange={(e) => onSearch(e.target.value)}
                placeholder="Reports, campaigns, recycling centers, guides…"
                className="input !py-4 !pl-12 font-display text-lg" aria-label="Search CleanKarachi" />
            )}
          </div>
          {searching && <p className="mt-4 text-sm text-mute">Searching live records…</p>}
          {!searching && results.length > 0 && (
            <div className="mt-4 max-h-[42vh] divide-y divide-line overflow-y-auto border border-line bg-surface">
              {results.map((r, i) => (
                <Link key={i} href={r.href} className="group flex items-center gap-3 px-4 py-3.5 text-sm transition hover:bg-gold/[0.05]">
                  <span className="badge badge-gold shrink-0">{r.kind}</span>
                  <span className="flex-1 text-paper group-hover:text-goldbright">{r.title}</span>
                  <span className="hidden text-mute sm:block">{r.sub}</span>
                  <FontAwesomeIcon icon={faArrowRight} className="text-xs text-gold opacity-0 transition group-hover:opacity-100" />
                </Link>
              ))}
            </div>
          )}
          {!searching && query.trim().length >= 2 && results.length === 0 && (
            <p className="mt-4 text-sm text-mute">No results for “{query}”.</p>
          )}
          {query.trim().length < 2 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {QUICK.map(([label, href]) => (
                <Link key={href} href={href} className="badge !px-3 !py-1.5 transition hover:border-gold hover:text-goldbright">{label}</Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 top-[72px] z-[99] xl:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`} aria-hidden={!open}>
        <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
        <nav aria-label="Mobile"
          className={`absolute right-0 top-0 flex h-full w-[min(88vw,380px)] flex-col overflow-y-auto border-l border-line bg-ink2 px-6 py-7 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${open ? "translate-x-0" : "translate-x-full"}`}>
          <p className="eyebrow mb-5">Menu</p>
          <div className="flex flex-col">
            {LINKS.map(([label, href], i) => (
              <Link key={href + label} href={href} style={{ transitionDelay: open ? `${60 + i * 45}ms` : "0ms" }}
                className={`font-display flex items-baseline gap-3 border-b border-line py-3.5 text-2xl font-bold uppercase tracking-wide transition-all duration-500 hover:text-goldbright ${pathname === href ? "text-gold" : "text-paper"} ${open ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0"}`}>
                <span className="index-num">{String(i + 1).padStart(2, "0")}</span>{label}
              </Link>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-4">
            {MORE.map(([label, href]) => (
              <Link key={href} href={href} className="py-2 text-sm font-medium text-sub transition hover:text-goldbright">{label}</Link>
            ))}
          </div>
          <div className="mt-8 flex gap-3 pb-4">
            {user
              ? <Link href={ROLE_HOME[user.role]} className="btn-gold flex-1">My Dashboard</Link>
              : <><Link href="/login" className="btn-ghost flex-1">Login</Link><Link href="/register" className="btn-gold flex-1">Register</Link></>}
          </div>
          <p className="mt-auto pt-6 text-[10px] font-bold uppercase tracking-[0.35em] text-mute">Cleaner Streets · Cooler Communities</p>
        </nav>
      </div>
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
    <footer className="relative overflow-hidden border-t border-line bg-ink2">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="gold-glow pointer-events-none absolute -top-40 left-1/2 h-80 w-[900px] max-w-[95vw] -translate-x-1/2" aria-hidden="true" />
      <div className="relative mx-auto max-w-site px-4 pt-16 sm:px-6 lg:px-10 lg:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-6 pb-12">
          <div>
            <p className="eyebrow">CleanKarachi — Clean &amp; Cool</p>
            <p className="font-display mt-4 max-w-xl text-3xl font-bold uppercase leading-[1.02] tracking-tight text-paper sm:text-4xl">
              Cleaner streets.<br /><span className="text-metallic">Cooler communities.</span>
            </p>
          </div>
          <Magnetic>
            <Link href="/report-waste" className="btn-gold">Report an Issue <FontAwesomeIcon icon={faArrowRight} /></Link>
          </Magnetic>
        </div>
        <hr className="rule-animated" />
        <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-sub">One connected platform for citizens, collection teams, municipal authorities and environmental organizations across Karachi.</p>
            <div className="mt-6 space-y-2.5 text-sm text-sub">
              <p><FontAwesomeIcon icon={faLocationDot} className="mr-2.5 w-4 text-gold" />Karachi, Sindh, Pakistan</p>
              <p><FontAwesomeIcon icon={faEnvelope} className="mr-2.5 w-4 text-gold" /><a className="link-underline hover:text-goldbright" href="mailto:muhammadibsam63@gmail.com">muhammadibsam63@gmail.com</a></p>
              <p><FontAwesomeIcon icon={faWhatsapp} className="mr-2.5 w-4 text-gold" /><a className="link-underline hover:text-goldbright" href="https://wa.me/923228742404" target="_blank" rel="noreferrer">+92 322 8742404</a></p>
              <p><FontAwesomeIcon icon={faInstagram} className="mr-2.5 w-4 text-gold" /><a className="link-underline hover:text-goldbright" href="https://instagram.com/muhammad_ibsam_09" target="_blank" rel="noreferrer">@muhammad_ibsam_09</a></p>
            </div>
            <div className="mt-6 flex gap-2">
              <a href="https://wa.me/923228742404" target="_blank" rel="noreferrer" aria-label="WhatsApp" className={iconBtn}><FontAwesomeIcon icon={faWhatsapp} /></a>
              <a href="https://instagram.com/muhammad_ibsam_09" target="_blank" rel="noreferrer" aria-label="Instagram" className={iconBtn}><FontAwesomeIcon icon={faInstagram} /></a>
              <a href="mailto:muhammadibsam63@gmail.com" aria-label="Email" className={iconBtn}><FontAwesomeIcon icon={faEnvelope} /></a>
            </div>
          </div>
          {cols.map(([title, links]) => (
            <div key={title}>
              <h4 className="mb-5 font-manrope text-[11px] font-extrabold uppercase tracking-[0.32em] text-gold">{title}</h4>
              <ul className="space-y-3 text-sm">
                {links.map(([label, href]) => (
                  <li key={href}><Link href={href} className="link-underline text-sub transition hover:text-goldbright">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <hr className="rule" />
        <div className="select-none overflow-hidden py-6 text-center" aria-hidden="true">
          <span className="font-display block whitespace-nowrap text-[13.5vw] font-bold uppercase leading-[0.85] tracking-tight text-white/[0.045] lg:text-[11rem]">
            Clean<span className="text-gold/[0.09]">Karachi</span>
          </span>
        </div>
        <hr className="rule" />
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6 text-xs text-mute">
          <span>© {new Date().getFullYear()} CleanKarachi — Clean &amp; Cool. Cleaner Streets. Cooler Communities.</span>
          <span className="font-manrope font-bold uppercase tracking-[0.28em] text-sub">
            Crafted by <span className="text-metallic">MD. IBSAM</span>
          </span>
          <span className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-goldbright">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-goldbright">Terms &amp; Conditions</Link>
            <Link href="/accessibility" className="hover:text-goldbright">Accessibility</Link>
            <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top"
              className="flex h-9 w-9 items-center justify-center border border-line text-gold transition hover:border-gold hover:bg-gold hover:text-ink">
              <FontAwesomeIcon icon={faArrowUp} className="text-xs" />
            </button>
          </span>
        </div>
      </div>
    </footer>
  );
}
