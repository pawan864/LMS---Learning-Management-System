import { useState } from "react";
import { BookOpen, FileText, Video, ExternalLink, Search } from "lucide-react";
import { Card, SectionHead } from "../../components/shared";
import { useTheme, GOLD, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface UploadItem {
  id?: string;
  _id?: string;
  title: string;
  type?: string;
  chapter?: string;
  date?: string;
  size?: string;
  fileUrl?: string;
}

interface ContentItem {
  _id: string;
  title: string;
  subject?: string;
  type?: string;
  chapter?: string;
}

export function SLearningContent() {
  const { t } = useTheme();
  const { data: uploads, loading: loadingUploads } = useLiveCollection<UploadItem>("/api/uploads", "content:changed");
  const { data: contents, loading: loadingContents } = useLiveCollection<ContentItem>("/api/content", "content:changed");
  const [query, setQuery] = useState("");
  const [filterType, setFilterType] = useState("All");

  const apiBase = import.meta.env.VITE_API_URL || "";

  const combined = [
    ...uploads.map((u) => ({
      id: u.id || u._id || u.title,
      title: u.title,
      meta: `${u.type || "Material"} · ${u.chapter || "General"} · ${u.size || "—"}`,
      type: u.type || "Notes/PDF",
      url: u.fileUrl
        ? /^https?:\/\//i.test(u.fileUrl)
          ? u.fileUrl
          : `${apiBase}${u.fileUrl}`
        : "",
    })),
    ...contents.map((c) => ({
      id: c._id,
      title: c.title,
      meta: `${c.subject || "Course"} · ${c.chapter || c.type || "Module"}`,
      type: c.type || "Module",
      url: "",
    })),
  ].filter((item) => {
    const matchesQuery = !query.trim() || item.title.toLowerCase().includes(query.toLowerCase()) || item.meta.toLowerCase().includes(query.toLowerCase());
    const matchesType = filterType === "All" || item.type.toLowerCase().includes(filterType.toLowerCase());
    return matchesQuery && matchesType;
  });

  return (
    <div className="space-y-4">
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookOpen size={17} color={GOLD} />
          <div>
            <div className="text-sm font-bold" style={{ color: t.textPrimary }}>Learning Content & Study Modules</div>
            <div className="text-[11px]" style={{ color: t.textMuted }}>Lecture notes, PDFs, and chapter modules uploaded by faculty</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm" style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}` }}>
            <Search size={13} style={{ color: t.textMuted }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topic..."
              className="bg-transparent outline-none text-xs w-40"
              style={{ color: t.textPrimary }}
            />
          </div>
          {["All", "Notes", "Video", "Module"].map((ft) => (
            <button
              key={ft}
              type="button"
              onClick={() => setFilterType(ft)}
              className="px-2.5 py-1 rounded-sm text-[11px] font-bold cursor-pointer"
              style={{
                background: filterType === ft ? GOLD : t.bgInput,
                color: filterType === ft ? NAVY : t.textSecondary,
                border: `1px solid ${filterType === ft ? GOLD : t.borderStrong}`,
              }}
            >
              {ft}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <SectionHead title={`Available Modules (${combined.length})`} />
        {loadingUploads || loadingContents ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>Loading study materials...</div>
        ) : combined.length === 0 ? (
          <div className="p-6 text-center text-xs" style={{ color: t.textMuted }}>No matching study modules found.</div>
        ) : (
          <div className="divide-y" style={{ borderColor: t.divider }}>
            {combined.map((item) => (
              <div key={item.id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded flex items-center justify-center shrink-0" style={{ background: `${GOLD}18`, color: GOLD }}>
                    {item.type.toLowerCase().includes("video") ? <Video size={15} /> : <FileText size={15} />}
                  </div>
                  <div>
                    <div className="text-xs font-bold" style={{ color: t.textPrimary }}>{item.title}</div>
                    <div className="text-[11px]" style={{ color: t.textMuted }}>{item.meta}</div>
                  </div>
                </div>
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm text-[11px] font-bold"
                    style={{ background: NAVY, color: "#fff" }}
                  >
                    Open <ExternalLink size={11} />
                  </a>
                ) : (
                  <span className="px-2.5 py-1 rounded text-[10px] font-semibold" style={{ background: t.bgInput, color: t.textSecondary }}>
                    Ready
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
