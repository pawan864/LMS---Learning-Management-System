import { useRef, useState } from "react";
import { FileText, Video, Upload, X, CheckCircle2, FileType2, Eye } from "lucide-react";
import { Card, SectionHead, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";

type UploadedFile = {
  id: string;
  title: string;
  subject?: string;
  materialType?: string;
  type: string;
  chapter: string;
  date: string;
  size: string;
  fileUrl?: string;
};

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate() {
  return new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

function extType(name: string) {
  const ext = name.split(".").pop()?.toUpperCase() || "FILE";
  return ext;
}

export function FUpload() {
  const { t } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [subject, setSubject] = useState("Physics");
  const [customSubject, setCustomSubject] = useState("");
  const [extraSubjects, setExtraSubjects] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("gcw_custom_subjects");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [chapter, setChapter] = useState("");
  const [materialType, setMaterialType] = useState("Notes/PDF");
  const [customMaterialType, setCustomMaterialType] = useState("");
  const [extraMaterialTypes, setExtraMaterialTypes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("gcw_custom_material_types");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const subjectOptions = Array.from(new Set(["Physics", "Chemistry", "Maths", ...extraSubjects]));
  const materialTypeOptions = Array.from(
    new Set(["Notes/PDF", "Assignment", "Formula Sheet", "Recorded Video Link", ...extraMaterialTypes])
  );

  const [uploading, setUploading] = useState(false);
  const [justUploaded, setJustUploaded] = useState(false);
  const [error, setError] = useState("");

  const { data: recent, loading, reload } = useLiveCollection<UploadedFile>("/api/uploads", "content:changed");
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const MAX_SIZE = 50 * 1024 * 1024; // 50MB

  function handleFilePicked(file: File | null) {
    setError("");
    setJustUploaded(false);
    if (!file) return;
    const allowed = ["pdf", "mp4", "docx", "doc"];
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!allowed.includes(ext)) {
      setError("Unsupported file type. Please upload PDF, MP4, or DOCX.");
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("File exceeds the 50 MB limit.");
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    handleFilePicked(file);
  }

  async function handleUpload() {
    if (!selectedFile) {
      setError("Please select a file before uploading.");
      return;
    }
    const finalSubject = subject === "Other" ? customSubject.trim() : subject;
    if (!finalSubject) {
      setError("Please enter a custom Subject name.");
      return;
    }
    if (!chapter.trim()) {
      setError("Please enter a Chapter / Topic.");
      return;
    }
    const finalMaterialType = materialType === "Other" ? customMaterialType.trim() : materialType;
    if (!finalMaterialType) {
      setError("Please enter a custom Material Type.");
      return;
    }

    if (subject === "Other" && !subjectOptions.includes(finalSubject)) {
      const next = [...extraSubjects, finalSubject];
      setExtraSubjects(next);
      try { localStorage.setItem("gcw_custom_subjects", JSON.stringify(next)); } catch { /* ignore */ }
      setSubject(finalSubject);
      setCustomSubject("");
    }
    if (materialType === "Other" && !materialTypeOptions.includes(finalMaterialType)) {
      const next = [...extraMaterialTypes, finalMaterialType];
      setExtraMaterialTypes(next);
      try { localStorage.setItem("gcw_custom_material_types", JSON.stringify(next)); } catch { /* ignore */ }
      setMaterialType(finalMaterialType);
      setCustomMaterialType("");
    }

    setUploading(true);
    setError("");
    
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("title", selectedFile.name.replace(/\.[^/.]+$/, ""));
      formData.append("subject", finalSubject);
      formData.append("materialType", finalMaterialType);
      formData.append("type", extType(selectedFile.name));
      formData.append("chapter", `Ch. ${chapter}`);
      formData.append("date", formatDate());
      formData.append("size", formatSize(selectedFile.size));

      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const token = localStorage.getItem("gcw_token") || sessionStorage.getItem("gcw_token");
      const res = await fetch(`${apiBase}/api/uploads`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      
      setJustUploaded(true);
      setSelectedFile(null);
      setChapter("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setTimeout(() => setJustUploaded(false), 3000);
      reload();
    } catch (err: any) {
      setError(err.message || "Failed to upload file");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const token = localStorage.getItem("gcw_token") || sessionStorage.getItem("gcw_token");
      await fetch(`${apiBase}/api/uploads/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      reload();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="space-y-3">
      <Card className="p-5">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-4" style={{ color: t.textMuted }}>
          Upload New Material
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>
              Subject
            </label>
            <select
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full rounded-sm px-3 py-2 text-sm outline-none transition-colors duration-200 focus:ring-2 cursor-pointer"
              style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
            >
              {subjectOptions.map(o => <option key={o} value={o}>{o}</option>)}
              <option value="Other">Other (Custom)</option>
            </select>
            {subject === "Other" && (
              <div className="flex gap-1.5 mt-2">
                <input
                  type="text"
                  value={customSubject}
                  onChange={e => setCustomSubject(e.target.value)}
                  placeholder="Enter custom subject..."
                  className="flex-1 rounded-sm px-3 py-1.5 text-xs outline-none transition-colors duration-200 focus:ring-2"
                  style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
                />
                {customSubject.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      const val = customSubject.trim();
                      if (!subjectOptions.includes(val)) {
                        const next = [...extraSubjects, val];
                        setExtraSubjects(next);
                        try { localStorage.setItem("gcw_custom_subjects", JSON.stringify(next)); } catch { /* ignore */ }
                      }
                      setSubject(val);
                      setCustomSubject("");
                    }}
                    className="px-2.5 py-1 rounded-sm text-xs font-bold cursor-pointer shrink-0"
                    style={{ background: GOLD, color: "#0D1526" }}
                  >
                    Add
                  </button>
                )}
              </div>
            )}
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>
              Chapter / Topic
            </label>
            <input
              type="text"
              value={chapter}
              onChange={e => setChapter(e.target.value)}
              placeholder="e.g. Electromagnetic Induction"
              className="w-full rounded-sm px-3 py-2 text-sm outline-none transition-colors duration-200 focus:ring-2"
              style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>
              Material Type
            </label>
            <select
              value={materialType}
              onChange={e => setMaterialType(e.target.value)}
              className="w-full rounded-sm px-3 py-2 text-sm outline-none transition-colors duration-200 focus:ring-2 cursor-pointer"
              style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
            >
              {materialTypeOptions.map(o => <option key={o} value={o}>{o}</option>)}
              <option value="Other">Other (Custom)</option>
            </select>
            {materialType === "Other" && (
              <div className="flex gap-1.5 mt-2">
                <input
                  type="text"
                  value={customMaterialType}
                  onChange={e => setCustomMaterialType(e.target.value)}
                  placeholder="Enter custom material type..."
                  className="flex-1 rounded-sm px-3 py-1.5 text-xs outline-none transition-colors duration-200 focus:ring-2"
                  style={{ background: t.bgInput, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
                />
                {customMaterialType.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      const val = customMaterialType.trim();
                      if (!materialTypeOptions.includes(val)) {
                        const next = [...extraMaterialTypes, val];
                        setExtraMaterialTypes(next);
                        try { localStorage.setItem("gcw_custom_material_types", JSON.stringify(next)); } catch { /* ignore */ }
                      }
                      setMaterialType(val);
                      setCustomMaterialType("");
                    }}
                    className="px-2.5 py-1 rounded-sm text-xs font-bold cursor-pointer shrink-0"
                    style={{ background: GOLD, color: "#0D1526" }}
                  >
                    Add
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.mp4,.docx,.doc"
          className="hidden"
          onChange={e => handleFilePicked(e.target.files?.[0] ?? null)}
        />

        <div
          className="border-2 border-dashed rounded-sm p-8 text-center transition-all duration-200 cursor-pointer"
          style={{
            borderColor: dragging ? GOLD : selectedFile ? "#15803D" : t.borderStrong,
            background: dragging ? `${GOLD}08` : selectedFile ? "#F0FDF408" : "transparent",
          }}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          {selectedFile ? (
            <>
              <CheckCircle2 size={28} style={{ color: "#15803D", margin: "0 auto 8px" }} />
              <div className="font-medium text-sm" style={{ color: t.textPrimary }}>{selectedFile.name}</div>
              <div className="text-[11px] mt-1" style={{ color: t.textMuted }}>{formatSize(selectedFile.size)} · Ready to upload</div>
              <button
                onClick={e => { e.stopPropagation(); setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
                className="mt-2 text-[11px] font-medium inline-flex items-center gap-1 transition-colors duration-200 cursor-pointer hover:opacity-70"
                style={{ color: LIVE_RED }}
              >
                <X size={12} /> Remove
              </button>
            </>
          ) : (
            <>
              <Upload
                size={28}
                className="transition-transform duration-200"
                style={{
                  color: dragging ? GOLD : t.textMuted,
                  margin: "0 auto 8px",
                  transform: dragging ? "scale(1.15)" : "scale(1)",
                }}
              />
              <div className="font-medium text-sm" style={{ color: t.textPrimary }}>
                Drag & drop file here, or <span style={{ color: GOLD }}>browse</span>
              </div>
              <div className="text-[11px] mt-1" style={{ color: t.textMuted }}>PDF, MP4, DOCX · Max 50 MB</div>
            </>
          )}
        </div>

        {error && (
          <div className="mt-2 text-[12px] font-medium" style={{ color: LIVE_RED }}>
            {error}
          </div>
        )}
        {justUploaded && (
          <div className="mt-2 text-[12px] font-medium flex items-center gap-1" style={{ color: "#15803D" }}>
            <CheckCircle2 size={13} /> Material uploaded successfully!
          </div>
        )}

        <div className="flex justify-end mt-4">
          <ActionBtn gold onClick={handleUpload} disabled={uploading}>
            {uploading ? (
              <>
                <span
                  className="inline-block w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin"
                />
                Uploading...
              </>
            ) : (
              <>
                <Upload size={13} /> Upload Material
              </>
            )}
          </ActionBtn>
        </div>
      </Card>

      <Card>
        <SectionHead title="Recently Uploaded" />
        {recent.length === 0 && (
          <div className="px-4 py-8 text-center text-[12px]" style={{ color: t.textMuted }}>
            No materials uploaded yet.
          </div>
        )}
        {recent.map(f => (
          <div
            key={f.id}
            onMouseEnter={() => setHoveredRow(f.id)}
            onMouseLeave={() => setHoveredRow(null)}
            className="flex items-center gap-3 px-4 py-3 border-b last:border-0 transition-colors duration-200 group"
            style={{ borderColor: t.divider, background: hoveredRow === f.id ? t.bgInput : "transparent" }}
          >
            <div
              className="w-9 h-9 rounded-sm flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110"
              style={{ background: "#EFF6FF" }}
            >
              {f.type === "MP4" ? <Video size={16} color="#1D4ED8" /> : f.type === "DOCX" || f.type === "DOC" ? <FileType2 size={16} color="#1D4ED8" /> : <FileText size={16} color="#1D4ED8" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[12px] font-semibold truncate" style={{ color: t.textPrimary }}>{f.title}</div>
              <div className="text-[10px]" style={{ color: t.textMuted }}>
                {f.subject ? `${f.subject} · ` : ""}{f.chapter}{f.materialType ? ` · ${f.materialType}` : ""} · {f.type} · {f.size} · {f.date}
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => {
                  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000";
                  window.open(f.fileUrl ? `${apiBase}${f.fileUrl}` : "#", "_blank");
                }}
                title="View"
                className="flex items-center gap-1 text-[11px] font-medium transition-all duration-200 cursor-pointer hover:opacity-70 hover:scale-105 active:scale-95"
                style={{ color: "#1D4ED8" }}
              >
                <Eye size={13} /> View
              </button>
              <button
                onClick={() => handleDelete(f.id)}
                title="Delete"
                className="flex items-center gap-1 text-[11px] font-medium transition-all duration-200 cursor-pointer hover:opacity-70 hover:scale-105 active:scale-95"
                style={{ color: LIVE_RED }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </Card>

    </div>
  );
}