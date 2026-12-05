import { useState } from "react";
import { Mail, Phone, MapPin, Send, Linkedin, Instagram, Youtube, Twitter, ShieldCheck, Award, Users, Globe } from "lucide-react";
import { GOLD, NAVY } from "../../../lib/theme";
import { useToast } from "../../../lib/toast";
import { useHomeCms } from "../cms";

const SOCIAL_ICON_MAP = {
  Instagram,
  YouTube: Youtube,
  LinkedIn: Linkedin,
  Twitter,
} as const;

const TRUST_STRIP = [
  { Icon: Users, label: "2.5L+ Students Enrolled" },
  { Icon: Award, label: "ISO 9001:2015 Certified" },
  { Icon: ShieldCheck, label: "Secure Payments" },
];

export function Footer() {
  const notify = useToast();
  const { cms } = useHomeCms();
  const [email, setEmail] = useState("");
  const footer = cms.footer;
  if (footer.visible === false) return null;

  function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) {
      notify("Please enter a valid email address.");
      return;
    }
    notify(`Subscribed! Updates will be sent to ${email}.`);
    setEmail("");
  }

  return (
    <footer id="contact" style={{ background: NAVY }}>
      <div className="border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-center sm:justify-between gap-4">
          {TRUST_STRIP.map((item) => {
            const Icon = item.Icon;
            return (
              <div key={item.label} className="flex items-center gap-2 text-white/60 text-[14px]">
                <Icon size={17} style={{ color: GOLD }} />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid sm:grid-cols-2 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded flex items-center justify-center font-black text-white text-base" style={{ background: GOLD, fontFamily: "'Barlow Condensed', sans-serif" }}>
              {cms.navbar.brandShort || "GCW"}
            </div>
            <span className="font-black text-white text-lg" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
              {cms.navbar.brandName || "GenZ Career Wing"}
            </span>
          </div>

          <p className="text-white/55 text-[14px] leading-relaxed mb-5 max-w-xs">
            {footer.description}
          </p>

          <div className="space-y-2.5 mb-6">
            <a href={`mailto:${footer.email}`} className="flex items-center gap-2 text-white/60 text-[14px] hover:text-white transition-colors">
              <Mail size={15} />
              <span>{footer.email}</span>
            </a>
            <a href={`tel:${footer.phone.replace(/\s+/g, "")}`} className="flex items-center gap-2 text-white/60 text-[14px] hover:text-white transition-colors">
              <Phone size={15} />
              <span>{footer.phone}</span>
            </a>
            <div className="flex items-center gap-2 text-white/60 text-[14px]">
              <MapPin size={15} />
              <span>{footer.address}</span>
            </div>
          </div>

          <p className="text-white text-[13px] font-semibold uppercase tracking-wider mb-2">
            Get exam alerts &amp; tips
          </p>

          <form onSubmit={subscribe} className="flex gap-2 max-w-sm mb-6">
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="Your email for updates"
              className="flex-1 px-3 py-2.5 rounded-sm text-[14px] outline-none focus:ring-1"
              style={{ background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.15)" }}
            />
            <button type="submit" className="px-3.5 rounded-sm flex items-center justify-center transition-opacity hover:opacity-90" style={{ background: GOLD }}>
              <Send size={16} color={NAVY} />
            </button>
          </form>

          <div className="flex gap-3">
            {footer.socials.map((social, i) => {
              const Icon = SOCIAL_ICON_MAP[social.platform as keyof typeof SOCIAL_ICON_MAP] || Globe;
              return (
                <a
                  key={`${social.platform}-${i}`}
                  href={social.href || "#"}
                  target={social.href && social.href !== "#" ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white/60 hover:text-white transition-colors"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
                >
                  <Icon size={16} />
                </a>
              );
            })}
          </div>
        </div>

        {footer.columns.map((col) => (
          <div key={col.title}>
            <div className="text-white text-[13.5px] font-bold uppercase tracking-wider mb-4">
              {col.title}
            </div>
            <ul className="space-y-3">
              {col.items.map((it) => (
                <li key={it.label}>
                  <a
                    href={it.href || "#"}
                    target={/^https?:\/\//i.test(it.href || "") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="text-white/55 text-[14px] hover:text-white transition-colors"
                  >
                    {it.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-white/40 text-[12.5px]">{footer.copyright}</span>
          <div className="flex flex-wrap justify-center gap-4 text-white/40 text-[12.5px]">
            <a href="#" className="hover:text-white/70 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white/70 transition-colors">Terms</a>
            <a href="#" className="hover:text-white/70 transition-colors">Sitemap</a>
            <a href="#" className="hover:text-white/70 transition-colors">Grievance Redressal</a>
          </div>
        </div>
      </div>
    </footer>
  );
}