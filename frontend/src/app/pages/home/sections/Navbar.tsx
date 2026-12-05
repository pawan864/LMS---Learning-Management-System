import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { Menu, X, Moon, Sun, ChevronDown } from "lucide-react";
import { useTheme, GOLD, NAVY } from "../../../lib/theme";
import { useToast } from "../../../lib/toast";
import { NAV_MEGA_MENUS, type NavAction } from "./navbarMenus";

const LINKS = [
  { href: "#about", label: "About Us" },
  { href: "#programs", label: "Programs" },
  { href: "#study-resources", label: "Study Resources" },
  { href: "#platforms", label: "Platforms" },
  { href: "#features", label: "Why Us" },
  { href: "#results", label: "Results" },
  { href: "#testimonials", label: "Stories" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
  { href: "#careers", label: "Careers" },
  { href: "#contact", label: "Contact" },
];

const NAVBAR_OFFSET = 118; // navbar height (65px) + sticky results ticker (~45px) + breathing room

export function Navbar({ onLogin, onRegister }: { onLogin: () => void; onRegister: () => void }) {
  const { t, isDark, toggleDark } = useTheme();
  const notify = useToast();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeLink, setActiveLink] = useState("");
  const [hoverLink, setHoverLink] = useState("");
  const [cardLeft, setCardLeft] = useState(16);
  const [pointerLeft, setPointerLeft] = useState(40);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [logoHover, setLogoHover] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const navBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  function openMenu(href: string) {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setHoverLink(href);
  }

  useLayoutEffect(() => {
    if (!hoverLink || !headerRef.current || !cardRef.current) return;
    const btn = navBtnRefs.current[hoverLink];
    if (!btn) return;
    const headerRect = headerRef.current.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const cardWidth = cardRef.current.offsetWidth;
    const iconCenterX = btnRect.left - headerRect.left + btnRect.width / 2;
    const desiredLeft = iconCenterX - cardWidth / 2;
    const maxLeft = Math.max(16, headerRect.width - cardWidth - 16);
    const nextCardLeft = Math.max(16, Math.min(desiredLeft, maxLeft));
    setCardLeft(nextCardLeft);
    setPointerLeft(Math.max(20, Math.min(iconCenterX - nextCardLeft, cardWidth - 20)));
  }, [hoverLink]);

  function scheduleCloseMenu() {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setHoverLink("");
    }, 120);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setHoverLink("");
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
      let current = "";
      let closestDist = Infinity;
      for (const l of LINKS) {
        const el = document.querySelector(l.href);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= NAVBAR_OFFSET + 8) {
            const dist = NAVBAR_OFFSET + 8 - rect.top;
            if (dist < closestDist) {
              closestDist = dist;
              current = l.href;
            }
          }
        }
      }
      setActiveLink(current);
    }
    window.addEventListener("scroll", onScroll);
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  function go(href: string) {
    setOpen(false);
    setHoverLink("");
    const el = document.querySelector(href);
    if (!el) {
      if (href === "#careers") {
        const contactEl = document.querySelector("#contact");
        if (contactEl) {
          const top = contactEl.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;
          window.scrollTo({ top, behavior: "smooth" });
        }
      }
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;
    window.scrollTo({ top, behavior: "smooth" });
  }

  function runAction(action: NavAction) {
    setHoverLink("");
    setOpen(false);
    if (action.type === "scroll") {
      go(action.href);
    } else if (action.type === "login") {
      onLogin();
    } else if (action.type === "register") {
      onRegister();
    } else if (action.type === "href") {
      window.location.href = action.url;
    } else if (action.type === "notify") {
      notify(action.message);
    }
  }

  const activeMegaMenu = hoverLink ? NAV_MEGA_MENUS[hoverLink] : undefined;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full transition-shadow duration-300 navbar-enter-left"
      onMouseLeave={scheduleCloseMenu}
      style={{
        background: t.bgHeader,
        borderBottom: `1px solid ${t.borderStrong}`,
        boxShadow: scrolled ? "0 4px 20px rgba(0,0,0,0.08)" : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
        <button
          onClick={() => go("#top")}
          onMouseEnter={() => setLogoHover(true)}
          onMouseLeave={() => setLogoHover(false)}
          className="flex items-center gap-2 shrink-0 group cursor-pointer"
        >
          <div
            className="w-9 h-9 rounded flex items-center justify-center font-black text-white text-sm transition-transform duration-300"
            style={{
              background: GOLD,
              fontFamily: "'Barlow Condensed', sans-serif",
              transform: logoHover ? "rotate(-8deg) scale(1.08)" : "rotate(0deg) scale(1)",
              boxShadow: logoHover ? "0 4px 14px rgba(232,163,61,0.45)" : "none",
            }}
          >
            GCW
          </div>
          <span
            className="font-black text-base hidden sm:block transition-colors duration-200"
            style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}
          >
            GenZ Career Wing
          </span>
        </button>

        <nav className="hidden lg:flex items-center gap-0.5 ml-2 xl:ml-4">
          {LINKS.map(l => {
            const isActive = activeLink === l.href;
            const isHover = hoverLink === l.href;
            return (
              <button
                key={l.href}
                ref={(el) => { navBtnRefs.current[l.href] = el; }}
                onClick={() => go(l.href)}
                onMouseEnter={() => openMenu(l.href)}
                onFocus={() => openMenu(l.href)}
                className="relative flex items-center gap-1 px-1.5 xl:px-2 py-2 text-[12px] xl:text-[12.5px] font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer"
                style={{ color: isActive ? GOLD : isHover ? t.textPrimary : t.textSecondary }}
              >
                {l.label}
                <span
                  className="absolute left-3 right-3 -bottom-0.5 h-[2px] rounded-full transition-transform duration-300 origin-left"
                  style={{
                    background: GOLD,
                    transform: isActive || isHover ? "scaleX(1)" : "scaleX(0)",
                  }}
                />
              </button>
            );
          })}
        </nav>

        <div className="ml-auto hidden lg:flex items-center gap-2.5">
          <button
            onClick={toggleDark}
            className="p-2 rounded-sm transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer"
            style={{ background: t.bgInput }}
          >
            <span className="inline-block transition-transform duration-500" style={{ transform: isDark ? "rotate(180deg)" : "rotate(0deg)" }}>
              {isDark ? <Sun size={15} color={GOLD} /> : <Moon size={15} style={{ color: t.textPrimary }} />}
            </span>
          </button>

          <button
            onClick={onLogin}
            className="group/login relative overflow-hidden px-4 py-2 rounded-sm text-[13px] font-bold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 cursor-pointer"
            style={{
              color: t.textPrimary,
              border: `1px solid ${t.borderStrong}`,
            }}
          >
            <span
              className="absolute inset-0 scale-x-0 group-hover/login:scale-x-100 origin-left transition-transform duration-500 ease-out"
              style={{ background: "#1e3a5f" }}
            />
            <span className="relative z-10 transition-colors duration-300 group-hover/login:text-white">
              Log In
            </span>
          </button>

          <button
            onClick={onRegister}
            className="group/cta relative overflow-hidden px-4 py-2 rounded-sm text-[13px] font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-95 cursor-pointer"
            style={{ background: GOLD, color: NAVY, boxShadow: "0 0 0 rgba(232,163,61,0)" }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 6px 18px rgba(232,163,61,0.45)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 0 rgba(232,163,61,0)"; }}
          >
            <span
              className="absolute inset-0 scale-x-0 group-hover/cta:scale-x-100 origin-left transition-transform duration-500 ease-out"
              style={{ background: "#1e3a5f" }}
            />
            <span className="relative z-10 transition-colors duration-300 group-hover/cta:text-white">
              Get Started Free
            </span>
          </button>
        </div>

        <button
          className="ml-auto lg:hidden p-1.5 rounded-sm transition-transform duration-200 active:scale-90 cursor-pointer"
          onClick={() => setOpen(o => !o)}
        >
          <span className="inline-block transition-transform duration-300" style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)" }}>
            {open ? <X size={22} color={t.textPrimary} /> : <Menu size={22} color={t.textPrimary} />}
          </span>
        </button>
      </div>

      {/* Desktop content-sized mega-menu card centered under active icon */}
      {activeMegaMenu && (
        <div
          ref={cardRef}
          className="hidden lg:block absolute top-full z-50 pt-2"
          onMouseEnter={() => openMenu(hoverLink)}
          onMouseLeave={scheduleCloseMenu}
          style={{
            left: cardLeft,
            maxWidth: "calc(100vw - 32px)",
            transition: "left 240ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {/* Pointer arrow pointing to hovered navbar icon */}
          <div
            className="absolute top-0.5 w-3 h-3 rotate-45 pointer-events-none z-10"
            style={{
              left: pointerLeft - 6,
              background: GOLD,
              transition: "left 240ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
          <div
            className="rounded-sm shadow-2xl overflow-hidden relative z-20 transition-all duration-200"
            style={{
              background: t.bgCard,
              border: `1px solid ${t.border}`,
              boxShadow: "0 18px 40px rgba(15, 23, 42, 0.14)",
              animation: "navMegaDrop 180ms cubic-bezier(0.22, 1, 0.36, 1) both",
            }}
          >
            <div className="h-[2px] w-full" style={{ background: GOLD }} />
            <div
              key={hoverLink}
              className="flex items-stretch overflow-x-auto"
              style={{ animation: "navMegaContentSwap 220ms cubic-bezier(0.22, 1, 0.36, 1) both" }}
            >
              {activeMegaMenu.map((col, colIdx) => (
                <div
                  key={colIdx}
                  className="min-w-[175px] max-w-[225px] px-4 py-4 shrink-0"
                  style={{
                    borderRight: colIdx < activeMegaMenu.length - 1 ? `1px solid ${t.divider}` : "none",
                  }}
                >
                  <div className="space-y-4">
                    {col.sections.map((sec, secIdx) => (
                      <div key={secIdx}>
                        {sec.title && (
                          <div
                            className="flex items-center gap-1.5 pb-1.5 mb-2.5 text-[13px] font-bold border-b"
                            style={{ color: t.textPrimary, borderColor: t.divider }}
                          >
                            <span className="text-[11px] font-bold leading-none" style={{ color: GOLD }}>^</span>
                            <span>{sec.title}</span>
                          </div>
                        )}
                        <ul className="space-y-1.5">
                          {sec.items.map((item) => (
                            <li key={item.label}>
                              <button
                                onClick={() => runAction(item.action)}
                                className="group/item w-full flex items-start gap-2 text-left text-[12px] leading-snug transition-colors duration-150 cursor-pointer"
                                style={{ color: t.textSecondary }}
                                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = GOLD; }}
                                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = t.textSecondary; }}
                              >
                                <span
                                  className="w-[5px] h-[5px] rounded-full shrink-0 mt-[5px] transition-transform duration-150 group-hover/item:scale-125"
                                  style={{ border: `1px solid ${t.textMuted}` }}
                                />
                                <span className="group-hover/item:underline">{item.label}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <style>{`
            @keyframes navMegaDrop {
              from { opacity: 0; transform: translateY(-6px); }
              to { opacity: 1; transform: translateY(0); }
            }
            @keyframes navMegaContentSwap {
              from { opacity: 0; transform: translateX(8px); }
              to { opacity: 1; transform: translateX(0); }
            }
          `}</style>
        </div>
      )}

      {/* Mobile menu */}
      <div
        className="lg:hidden overflow-y-auto transition-all duration-300 ease-out"
        style={{
          maxHeight: open ? "80vh" : 0,
          background: t.bgHeader,
          borderBottom: open ? `1px solid ${t.border}` : "1px solid transparent",
        }}
      >
        <div className="px-4 pb-4 pt-1 flex flex-col gap-1">
          {LINKS.map((l, i) => {
            const isExpanded = mobileExpanded === l.href;
            const cols = NAV_MEGA_MENUS[l.href] || [];
            return (
              <div key={l.href} className="border-b last:border-0" style={{ borderColor: t.divider }}>
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => go(l.href)}
                    className="flex-1 flex items-center gap-2 text-left py-2.5 text-[13px] font-semibold transition-all duration-200 cursor-pointer"
                    style={{
                      color: activeLink === l.href ? GOLD : t.textSecondary,
                      transform: open ? "translateX(0)" : "translateX(-12px)",
                      opacity: open ? 1 : 0,
                      transitionDelay: open ? `${i * 40}ms` : "0ms",
                    }}
                  >
                    {l.label}
                  </button>
                  <button
                    type="button"
                    aria-label={`Toggle ${l.label} menu`}
                    onClick={() => setMobileExpanded(isExpanded ? null : l.href)}
                    className="p-2 cursor-pointer"
                    style={{ color: t.textMuted }}
                  >
                    <ChevronDown
                      size={15}
                      className="transition-transform duration-200"
                      style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" }}
                    />
                  </button>
                </div>
                {isExpanded && (
                  <div className="pl-4 pb-3 space-y-3">
                    {cols.flatMap((c) => c.sections).map((sec, sIdx) => (
                      <div key={sIdx}>
                        {sec.title && (
                          <div className="text-[11.5px] font-bold mb-1.5 pb-1 border-b" style={{ color: t.textPrimary, borderColor: t.divider }}>
                            ^ {sec.title}
                          </div>
                        )}
                        <ul className="space-y-1.5">
                          {sec.items.map((item) => (
                            <li key={item.label}>
                              <button
                                onClick={() => runAction(item.action)}
                                className="flex items-start gap-2 text-left text-[12px] py-0.5 cursor-pointer"
                                style={{ color: t.textSecondary }}
                              >
                                <span className="w-[4px] h-[4px] rounded-full shrink-0 mt-[6px]" style={{ border: `1px solid ${t.textMuted}` }} />
                                <span>{item.label}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => { setOpen(false); onLogin(); }}
              className="group/mlogin relative overflow-hidden flex-1 px-4 py-2.5 rounded-sm text-[13px] font-bold transition-transform active:scale-95 cursor-pointer"
              style={{ border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
            >
              <span
                className="absolute inset-0 scale-x-0 group-hover/mlogin:scale-x-100 origin-left transition-transform duration-500 ease-out"
                style={{ background: "#1e3a5f" }}
              />
              <span className="relative z-10 transition-colors duration-300 group-hover/mlogin:text-white">
                Log In
              </span>
            </button>
            <button
              onClick={() => { setOpen(false); onRegister(); }}
              className="group/mcta relative overflow-hidden flex-1 px-4 py-2.5 rounded-sm text-[13px] font-bold transition-transform active:scale-95 cursor-pointer"
              style={{ background: GOLD, color: NAVY }}
            >
              <span
                className="absolute inset-0 scale-x-0 group-hover/mcta:scale-x-100 origin-left transition-transform duration-500 ease-out"
                style={{ background: "#1e3a5f" }}
              />
              <span className="relative z-10 transition-colors duration-300 group-hover/mcta:text-white">
                Get Started
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}