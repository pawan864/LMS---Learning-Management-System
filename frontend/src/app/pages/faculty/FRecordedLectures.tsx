import { useState } from "react";
import { Video, Plus, Eye } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface VideoRow {
  _id: string;
  subject: string;
  title: string;
  chapter: string;
  duration: string;
  views: number;
}

export function FRecordedLectures() {
  const { t } = useTheme();
  const notify = useToast();
  const { data: videos, loading, reload } = useLiveCollection<VideoRow>("/api/videos", "videos:changed");
  const [subject, setSubject] = useState("Physics");
  const [title, setTitle] = useState("");
  const [chapter, setChapter] = useState("");
  const [duration, setDuration] = useState("45 min");
  const [saving, setSaving] = useState(false);

  async function publishVideo(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { notify("Lecture title is required."); return; }
    setSaving(true);
    try {
      await api.post("/api/videos", {
        subject,
        title: title.trim(),
        chapter: chapter.trim() || "Core Module",
        duration,
        views: 0,
      });
      setTitle("");
      setChapter("");
      notify("Recorded lecture published.");
      reload();
    } catch (err) {
      notify(getErrorMessage(err, "Failed to publish video."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionHead title="Publish Recorded Lecture" />
        <form onSubmit={publishVideo} className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-3">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          >
            <option>Physics</option>
            <option>Chemistry</option>
            <option>Mathematics</option>
            <option>Biology</option>
          </select>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Lecture title"
            className="sm:col-span-2 px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <input
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            placeholder="Chapter & duration"
            className="px-3 py-2 rounded-sm text-xs outline-none"
            style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
          />
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-bold cursor-pointer disabled:opacity-60"
            style={{ background: GOLD, color: NAVY }}
          >
            <Plus size={13} /> {saving ? "Saving..." : "Publish"}
          </button>
        </form>
      </Card>

      <Card>
        <SectionHead title={`Recorded Lecture Library (${videos.length})`} />
        {loading ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading lectures...</div>
        ) : videos.length === 0 ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No recorded lectures published yet.</div>
        ) : (
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {videos.map((v) => (
              <div key={v._id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Video size={15} color={GOLD} />
                  <div>
                    <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{v.title}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>{v.subject} · {v.chapter} · {v.duration || "—"}</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono" style={{ color: t.textSecondary }}>
                  <Eye size={12} /> {v.views} views
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
