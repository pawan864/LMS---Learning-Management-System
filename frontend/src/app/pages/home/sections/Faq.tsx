import { useState } from "react";
import { Plus, Minus, MessageCircleQuestion } from "lucide-react";
import { useTheme, GOLD } from "../../../lib/theme";
import { useHomeCms } from "../cms";

export function Faq() {
  const { t, isDark } = useTheme();
  const { cms } = useHomeCms();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faq = cms.faq;
  if (faq.visible === false) return null;

  const hoverFill = isDark ? "#1e3a5f" : `${GOLD}22`;

  return (
    <section id="faq" className="py-16 sm:py-20" style={{ background: t.bgPage }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <span className="text-[12px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
            {faq.eyebrow}
          </span>
          <h2
            className="font-black mt-2"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", color: t.textPrimary }}
          >
            {faq.heading}
          </h2>
          <p className="text-[14.5px] mt-3" style={{ color: t.textSecondary }}>
            {faq.subtitle}
          </p>
        </div>

        <div className="space-y-2.5">
          {faq.items.map((f, i) => {
            const isOpen = openIdx === i;
            return (
              <div
                key={f.id || f.q}
                className="group/card relative overflow-hidden rounded-sm transition-all duration-300 cursor-pointer"
                style={{
                  background: t.bgCard,
                  border: `1px solid ${isOpen ? GOLD : t.border}`,
                  boxShadow: isOpen ? `0 8px 24px -10px ${GOLD}40` : "0 0 0 rgba(0,0,0,0)",
                }}
                onClick={() => setOpenIdx(isOpen ? null : i)}
              >
                <span
                  className="absolute inset-0 scale-x-0 group-hover/card:scale-x-100 origin-left transition-transform duration-500 ease-out pointer-events-none"
                  style={{ background: hoverFill }}
                />

                <button className="relative z-10 w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer">
                  <span
                    className="font-semibold text-[14px] transition-colors duration-300"
                    style={{ color: isOpen ? GOLD : t.textPrimary }}
                  >
                    {f.q}
                  </span>
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300"
                    style={{
                      background: isOpen ? GOLD : t.bgInput,
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  >
                    {isOpen ? <Minus size={14} color="#13213B" /> : <Plus size={14} style={{ color: t.textMuted }} />}
                  </span>
                </button>
                <div
                  className="relative z-10 px-5 overflow-hidden transition-all duration-300 ease-in-out"
                  style={{ maxHeight: isOpen ? 200 : 0, paddingBottom: isOpen ? 18 : 0 }}
                >
                  <p className="text-[13.5px] leading-relaxed" style={{ color: t.textSecondary, borderTop: `1px solid ${t.border}`, paddingTop: 14 }}>
                    {f.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div
          className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-sm"
          style={{ background: t.bgCard, border: `1px solid ${t.border}` }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: `${GOLD}1c` }}>
              <MessageCircleQuestion size={18} color={GOLD} />
            </div>
            <div className="text-left">
              <div className="font-bold text-[14px]" style={{ color: t.textPrimary }}>{faq.supportTitle}</div>
              <div className="text-[12.5px]" style={{ color: t.textSecondary }}>{faq.supportSubtitle}</div>
            </div>
          </div>
          <button
            onClick={() => document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" })}
            className="group/support relative overflow-hidden px-5 py-2.5 rounded-sm text-[13px] font-bold transition-all duration-300 hover:scale-[1.03] cursor-pointer shrink-0"
            style={{ background: GOLD, color: "#13213B" }}
          >
            <span
              className="absolute inset-0 scale-x-0 group-hover/support:scale-x-100 origin-left transition-transform duration-500 ease-out"
              style={{ background: "#1e3a5f" }}
            />
            <span className="relative z-10 transition-colors duration-300 group-hover/support:text-white">
              {faq.supportBtn}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}