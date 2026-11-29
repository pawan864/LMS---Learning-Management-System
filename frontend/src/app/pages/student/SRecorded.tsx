import { useState } from "react";
import { Play } from "lucide-react";
import { Card } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface Video { _id: string; subject: string; title: string; chapter: string; duration: string; views: number; createdAt: string; }

export function SRecorded() {
  const { t } = useTheme();
  const [subject, setSubject] = useState("All");
  const { data: videos, loading } = useLiveCollection<Video>("/api/videos", "videos:changed");

  const subjects = ["All", ...Array.from(new Set(videos.map(v => v.subject)))];
  const filtered = subject === "All" ? videos : videos.filter(v => v.subject === subject);

  return (
    <div className="space-y-3">
      <div className="flex gap-2 flex-wrap">
        {subjects.map(s => (
          <button key={s} onClick={() => setSubject(s)} className="px-3 py-1.5 rounded-sm text-[12px] font-bold transition-colors"
            style={{ background: subject === s ? NAVY : t.bgCard, color: subject === s ? "#fff" : t.textMuted, border: `1px solid ${subject === s ? NAVY : t.border}` }}>
            {s}
          </button>
        ))}
      </div>
      {loading ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No recorded lectures yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((v) => (
            <Card key={v._id} className="overflow-hidden group cursor-pointer hover:shadow-md transition-shadow">
              <div className="h-28 flex items-center justify-center relative" style={{ background: NAVY }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "rgba(232,163,61,0.2)", border: `2px solid ${GOLD}` }}>
                  <Play size={20} fill={GOLD} color={GOLD} />
                </div>
                <span className="absolute bottom-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded" style={{ background: "rgba(0,0,0,0.6)", color: "white" }}>{v.duration}</span>
              </div>
              <div className="p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded" style={{ color: "#1D4ED8", background: "#EFF6FF" }}>{v.subject}</span>
                  <span className="text-[10px]" style={{ color: t.textMuted }}>{v.chapter}</span>
                </div>
                <div className="font-semibold text-[12px] leading-snug" style={{ color: t.textPrimary }}>{v.title}</div>
                <div className="flex justify-between mt-1.5 text-[10px]" style={{ color: t.textMuted }}>
                  <span>{new Date(v.createdAt).toLocaleDateString()}</span><span>{v.views} views</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}