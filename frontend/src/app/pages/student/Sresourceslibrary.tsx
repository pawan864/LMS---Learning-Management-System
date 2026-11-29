import { useState } from "react";
import { Library, FileText, Video, Search } from "lucide-react";
import { Card } from "../../components/shared";
import { useTheme, NAVY } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

interface Book { _id: string; title: string; category: string; copies: number; issued: number; }
interface ContentFile { _id: string; title: string; type: "Video" | "PDF"; subject: string; }

export function SResourcesLibrary() {
  const { t } = useTheme();
  const [query, setQuery] = useState("");
  const { data: books, loading: loadingB } = useLiveCollection<Book>("/api/library", "books:changed");
  const { data: files, loading: loadingF } = useLiveCollection<ContentFile>("/api/content", "content:changed");

  const filteredBooks = books.filter(b => b.title.toLowerCase().includes(query.toLowerCase()));
  const filteredFiles = files.filter(f => f.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>RESOURCES LIBRARY</h2>
        <div className="flex items-center gap-1.5 rounded-sm px-2.5 py-1.5" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
          <Search size={12} style={{ color: t.textMuted }} />
          <input placeholder="Search resources…" value={query} onChange={e => setQuery(e.target.value)} className="bg-transparent outline-none text-[12px] w-40" style={{ color: t.textPrimary }} />
        </div>
      </div>

      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5" style={{ color: t.textMuted }}><Library size={12} /> Library Books</div>
        {loadingB ? (
          <div className="text-center text-[12px] py-6" style={{ color: t.textMuted }}>Loading…</div>
        ) : filteredBooks.length === 0 ? (
          <div className="text-center text-[12px] py-6" style={{ color: t.textMuted }}>No books found.</div>
        ) : (
          filteredBooks.map((b) => (
            <div key={b._id} className="flex items-center justify-between py-2.5 border-b last:border-0" style={{ borderColor: t.divider }}>
              <div>
                <div className="text-[12px] font-semibold" style={{ color: t.textPrimary }}>{b.title}</div>
                <div className="text-[10px]" style={{ color: t.textMuted }}>{b.category}</div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: b.issued < b.copies ? "#15803D" : "#DC2626", background: b.issued < b.copies ? "#F0FDF4" : "#FEF2F2" }}>{b.issued < b.copies ? "Available" : "All Issued"}</span>
            </div>
          ))
        )}
      </Card>

      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5" style={{ color: t.textMuted }}><FileText size={12} /> Notes & Materials</div>
        {loadingF ? (
          <div className="text-center text-[12px] py-6" style={{ color: t.textMuted }}>Loading…</div>
        ) : filteredFiles.length === 0 ? (
          <div className="text-center text-[12px] py-6" style={{ color: t.textMuted }}>No materials found.</div>
        ) : (
          filteredFiles.map((f) => (
            <div key={f._id} className="flex items-center gap-2.5 py-2.5 border-b last:border-0" style={{ borderColor: t.divider }}>
              {f.type === "Video" ? <Video size={14} style={{ color: "#7C3AED" }} /> : <FileText size={14} style={{ color: "#1D4ED8" }} />}
              <div className="flex-1">
                <div className="text-[12px] font-semibold" style={{ color: t.textPrimary }}>{f.title}</div>
                <div className="text-[10px]" style={{ color: t.textMuted }}>{f.subject}</div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: NAVY, background: "#EFF6FF" }}>{f.type}</span>
              <ActionBtn small onClick={() => window.open(f.type === "Video" ? "https://www.youtube.com/watch?v=dQw4w9WgXcQ" : "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", "_blank")}>View</ActionBtn>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}