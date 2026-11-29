import { useState } from "react";
import { Check, Sparkles, ShieldCheck } from "lucide-react";
import { useTheme, GOLD, NAVY } from "../../../lib/theme";

type Billing = "monthly" | "yearly";

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    tagline: "For focused self-learners",
    monthly: 999,
    yearly: 799,
    popular: false,
    features: [
      "Recorded lectures for 1 exam track",
      "Weekly mock tests",
      "Basic performance analytics",
      "Community doubt forum",
      "Email support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Our most-enrolled plan",
    monthly: 2499,
    yearly: 1999,
    popular: true,
    features: [
      "Live classes + recordings, 1 exam track",
      "Unlimited full-length mock tests",
      "Deep analytics with weak-area mapping",
      "24×7 doubt resolution",
      "Monthly 1:1 mentor call",
      "Printed study material",
    ],
  },
  {
    id: "elite",
    name: "Elite",
    tagline: "For top-rank aspirants",
    monthly: 4499,
    yearly: 3599,
    popular: false,
    features: [
      "Everything in Pro, all exam tracks",
      "Weekly 1:1 mentor calls",
      "Personalised study plan",
      "Priority doubt resolution (<15 min)",
      "Rank-improvement guarantee*",
      "Dedicated success manager",
    ],
  },
];

export function Pricing({ onSelectPlan }: { onSelectPlan: (planName: string) => void }) {
  const { t } = useTheme();
  const [billing, setBilling] = useState<Billing>("yearly");

  return (
    <section id="pricing" className="py-16 sm:py-20" style={{ background: t.bgCard, borderTop: `1px solid ${t.border}`, borderBottom: `1px solid ${t.border}` }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-[12px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
            Simple, Transparent Pricing
          </span>
          <h2
            className="font-black mt-2 mb-3"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", color: t.textPrimary }}
          >
            Plans That Fit Your Prep
          </h2>
          <p className="text-[14.5px] leading-relaxed" style={{ color: t.textSecondary }}>
            No hidden fees. Switch or cancel anytime. All plans start with a free 3-day trial.
          </p>
        </div>

        {/* Billing toggle */}
        <div className="flex items-center justify-center gap-3 mb-12">
          <span
            className="text-[13px] font-semibold transition-colors duration-300"
            style={{ color: billing === "monthly" ? t.textPrimary : t.textMuted }}
          >
            Monthly
          </span>
          <button
            onClick={() => setBilling((b) => (b === "monthly" ? "yearly" : "monthly"))}
            className="relative w-12 h-6.5 rounded-full p-0.5 transition-colors duration-300 cursor-pointer"
            style={{ background: billing === "yearly" ? GOLD : t.borderStrong, height: 26, width: 46 }}
          >
            <span
              className="block w-[22px] h-[22px] rounded-full bg-white transition-transform duration-300 shadow"
              style={{ transform: billing === "yearly" ? "translateX(20px)" : "translateX(0)" }}
            />
          </button>
          <span
            className="text-[13px] font-semibold flex items-center gap-1.5 transition-colors duration-300"
            style={{ color: billing === "yearly" ? t.textPrimary : t.textMuted }}
          >
            Yearly
            <span
              className="px-1.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide"
              style={{ background: `${GOLD}22`, color: GOLD }}
            >
              Save 20%
            </span>
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto items-stretch">
          {PLANS.map((plan) => {
            const price = billing === "monthly" ? plan.monthly : plan.yearly;
            return (
              <div
                key={plan.id}
                className="group relative flex flex-col rounded-sm p-6 transition-all duration-300 hover:-translate-y-1.5"
                style={{
                  background: plan.popular ? NAVY : t.bgPage,
                  border: `1px solid ${plan.popular ? GOLD : t.border}`,
                  boxShadow: plan.popular ? `0 16px 36px -12px ${GOLD}55` : "0 0 0 rgba(0,0,0,0)",
                }}
              >
                {plan.popular && (
                  <span
                    className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide"
                    style={{ background: GOLD, color: NAVY }}
                  >
                    <Sparkles size={11} /> Most Popular
                  </span>
                )}

                <h3
                  className="font-bold text-[17px] mb-1"
                  style={{ color: plan.popular ? "#fff" : t.textPrimary }}
                >
                  {plan.name}
                </h3>
                <p className="text-[12.5px] mb-5" style={{ color: plan.popular ? "rgba(255,255,255,0.6)" : t.textSecondary }}>
                  {plan.tagline}
                </p>

                <div className="flex items-end gap-1.5 mb-1">
                  <span
                    className="font-black"
                    style={{ fontFamily: "'JetBrains Mono', monospace", color: plan.popular ? GOLD : t.textPrimary, fontSize: 34 }}
                  >
                    ₹{price.toLocaleString("en-IN")}
                  </span>
                  <span className="text-[13px] mb-1.5" style={{ color: plan.popular ? "rgba(255,255,255,0.55)" : t.textMuted }}>
                    /month
                  </span>
                </div>
                <p className="text-[11.5px] mb-6" style={{ color: plan.popular ? "rgba(255,255,255,0.45)" : t.textMuted }}>
                  {billing === "yearly" ? "billed annually" : "billed monthly"}
                </p>

                <ul className="space-y-2.5 mb-7 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-[13px]" style={{ color: plan.popular ? "rgba(255,255,255,0.8)" : t.textSecondary }}>
                      <Check size={15} className="shrink-0 mt-0.5" color={plan.popular ? GOLD : GOLD} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => onSelectPlan(plan.name)}
                  className="group/btn relative w-full overflow-hidden flex items-center justify-center py-3 rounded-sm text-[13.5px] font-bold cursor-pointer transition-transform duration-300 hover:scale-[1.02]"
                  style={{
                    background: plan.popular ? GOLD : "transparent",
                    color: plan.popular ? NAVY : t.textPrimary,
                    border: plan.popular ? "none" : `1px solid ${t.borderStrong}`,
                  }}
                >
                  {!plan.popular && (
                    <span
                      className="absolute inset-0 scale-x-0 group-hover/btn:scale-x-100 origin-left transition-transform duration-500 ease-out"
                      style={{ background: "#1e3a5f" }}
                    />
                  )}
                  <span className="relative z-10 transition-colors duration-300 group-hover/btn:text-white">
                    {plan.popular ? "Start Free Trial" : "Choose Plan"}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-2 mt-8 text-[12.5px]" style={{ color: t.textMuted }}>
          <ShieldCheck size={14} color={GOLD} />
          <span>*Rank-improvement guarantee applies to Elite plan, terms apply. No credit card required for trial.</span>
        </div>
      </div>
    </section>
  );
}