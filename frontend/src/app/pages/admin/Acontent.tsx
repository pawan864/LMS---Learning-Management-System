import { FolderOpen, Video, FileText, HardDrive, Upload } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface ContentFile {
  _id: string; title: string; type: "Video" | "PDF"; subject: string; faculty: string; size: string; createdAt: string;
}

export function AContent() {
  const { t } = useTheme();
  const { data: files, loading, reload } = useLiveCollection<ContentFile>("/api/content", "content:changed");

  const typeStyle = (type: string) => type === "Video" ? { color: "#7C3AED", bg: "#FAF5FF" } : { color: "#1D4ED8", bg: "#EFF6FF" };

  async function upload() {
    const title = window.prompt("File title?");
    if (!title) return;
    const type = (window.prompt("Type (Video / PDF)?", "PDF") || "PDF") as ContentFile["type"];
    const subject = window.prompt("Subject?") || "";
    const faculty = window.prompt("Faculty?") || "";
    const size = window.prompt("File size (e.g. 3.4 MB)?") || "";
    try {
      await api.post("/api/content", { title, type, subject, faculty, size });
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to add file."));
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Remove this file?")) return;
    try {
      await api.delete(`/api/content/${id}`);
      reload();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to remove file."));
    }
  }

  const videoCount = files.filter(f => f.type === "Video").length;
  const pdfCount = files.filter(f => f.type === "PDF").length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={FolderOpen} label="Total Files" value={String(files.length)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={Video} label="Recorded Lectures" value={String(videoCount)} color="#7C3AED" bg="#FAF5FF" />
        <StatCard icon={FileText} label="Notes & PDFs" value={String(pdfCount)} color={GOLD} bg={`${GOLD}18`} />
        <StatCard icon={HardDrive} label="Files Tracked" value={String(files.length)} color="#15803D" bg="#F0FDF4" />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>CONTENT LIBRARY</h2>
        <ActionBtn gold small onClick={upload}><Upload size={11} /> Upload Material</ActionBtn>
      </div>

      <Card>
        <SectionHead title="Recently Uploaded" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : files.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No files uploaded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                  {["Title", "Type", "Subject", "Faculty", "Uploaded", "Size", "Actions"].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {files.map((f) => {
                  const s = typeStyle(f.type);
                  return (
                    <tr key={f._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5 font-medium" style={{ color: t.textPrimary }}>{f.title}</td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: s.color, background: s.bg }}>{f.type}</span></td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{f.subject}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{f.faculty}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textMuted }}>{new Date(f.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textMuted }}>{f.size}</td>
                      <td className="px-4 py-2.5"><div className="flex gap-1.5"><ActionBtn small>View</ActionBtn><button className="text-[11px] font-medium" style={{ color: LIVE_RED }} onClick={() => remove(f._id)}>Remove</button></div></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}