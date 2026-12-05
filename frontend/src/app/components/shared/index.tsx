import type { ReactNode, CSSProperties, ElementType } from "react";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useToast } from "../../lib/toast";

export function Card({ children, className = "", style = {} }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const { t } = useTheme();
  return (
    <div className={`rounded-sm transition-colors duration-200 ${className}`} style={{ background: t.bgCard, border: `1px solid ${t.border}`, ...style }}>
      {children}
    </div>
  );
}

export function SectionHead({ badge, badgeColor = "#16A34A", title, action }: { badge?: string; badgeColor?: string; title?: string; action?: ReactNode }) {
  const { t } = useTheme();
  return (
    <div className="flex items-center justify-between px-3 py-2 border-b" style={{ borderColor: t.divider }}>
      <div className="flex items-center gap-2">
        {badge && <span className="px-2 py-0.5 rounded text-white text-[10px] font-bold uppercase tracking-wide" style={{ background: badgeColor }}>{badge}</span>}
        {title && !badge && <span className="text-sm font-bold" style={{ color: t.textPrimary }}>{title}</span>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, color, bg }: { icon: ElementType; label: string; value: string; color: string; bg: string }) {
  const { t } = useTheme();
  return (
    <Card className="p-3 flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-sm flex items-center justify-center shrink-0" style={{ background: bg }}>
        <Icon size={16} style={{ color }} />
      </div>
      <div>
        <div className="font-bold leading-tight" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, color }}>{value}</div>
        <div style={{ fontSize: 10, color: t.textMuted }}>{label}</div>
      </div>
    </Card>
  );
}

export function ActionBtn({ children, gold = false, onClick, small = false }: { children: ReactNode; gold?: boolean; onClick?: () => void; small?: boolean }) {
  const notify = useToast();
  const handleClick = onClick ?? (() => notify("Feature coming soon in the next update!"));
  return (
    <button onClick={handleClick}
      className={`flex items-center gap-1.5 font-bold rounded-sm transition-opacity hover:opacity-90 active:scale-[0.97] transition-transform cursor-pointer ${small ? "px-3 py-1 text-[11px]" : "px-4 py-2 text-xs"}`}
      style={{ background: gold ? GOLD : NAVY, color: gold ? NAVY : "#fff" }}>
      {children}
    </button>
  );
}
