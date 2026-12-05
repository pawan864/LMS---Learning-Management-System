import { useRef, useState } from "react";
import { FileText, Video, Upload, X, CheckCircle2, FileType2, Eye, Link2 } from "lucide-react";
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
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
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
    new Set(["Notes/PDF", "Assignment", "Formula Sheet", "Recorded Video Link", "Study Link", ...extraMaterialTypes])
  );
  const effectiveMaterialType = materialType === "Other" ? customMaterialType : materialType;
  const isLinkMaterial = effectiveMaterialType.toLowerCase().includes("link");

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [justUploaded, setJustUploaded] = useState(false);
  const [error, setError] = useState("");

  const { data: recent, loading, reload } = useLiveCollection<UploadedFile>("/api/uploads", "content:changed");
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const MAX_SIZE = 500 * 1024 * 1024; // 500 MB

  function handleFilePicked(file: File | null) {
    setError("");
    setJustUploaded(false);
    if (!file) return;
    const blockedExts = ["exe", "bat", "cmd", "sh", "msi", "dll", "vbs", "ps1"];
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (blockedExts.includes(ext)) {
      setError("Executable/script files are not allowed for security reasons.");
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("File exceeds the 500 MB limit.");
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

    const isLink = finalMaterialType.toLowerCase().includes("link");
    let normalizedLink = linkUrl.trim();
    if (isLink && !selectedFile) {
      if (!normalizedLink) {
        setError("Please paste a valid material / video link URL.");
        return;
      }
      if (!/^https?:\/\//i.test(normalizedLink)) {
        normalizedLink = `https://${normalizedLink}`;
      }
    } else if (!selectedFile && !normalizedLink) {
      setError("Please select a file before uploading.");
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
    setUploadProgress(0);
    setError("");
    
    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append("file", selectedFile);
        formData.append("title", selectedFile.name.replace(/\.[^/.]+$/, ""));
        formData.append("type", extType(selectedFile.name));
        formData.append("size", formatSize(selectedFile.size));
      } else {
        formData.append("title", linkTitle.trim() || `${chapter.trim()} (${finalMaterialType})`);
        formData.append("type", "LINK");
        formData.append("size", "Link");
        formData.append("fileUrl", normalizedLink);
      }
      formData.append("subject", finalSubject);
      formData.append("materialType", finalMaterialType);
      formData.append("chapter", `Ch. ${chapter}`);
      formData.append("date", formatDate());

      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const token = localStorage.getItem("gcw_token") || sessionStorage.getItem("gcw_token");

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${apiBase}/api/uploads`);
        if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable) {
            setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            try {
              const parsed = JSON.parse(xhr.responseText);
              reject(new Error(parsed?.error || `Upload failed (${xhr.status})`));
            } catch {
              reject(new Error(`Upload failed (${xhr.status})`));
            }
          }
        };
        xhr.onerror = () => reject(new Error("Network error while uploading file."));
        xhr.send(formData);
      });
      
      setJustUploaded(true);
      setSelectedFile(null);
      setChapter("");
      setLinkTitle("");
      setLinkUrl("");
      setUploadProgress(0);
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

        {isLinkMaterial && (
          <div
            className="mb-4 p-4 rounded-sm space-y-3 page-enter"
            style={{ background: t.bgInput, border: `1px solid ${GOLD}` }}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: GOLD }}>
              <Link2 size={13} /> Paste Resource / Video Link
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>
                  Link Title (optional)
                </label>
                <input
                  type="text"
                  value={linkTitle}
                  onChange={e => setLinkTitle(e.target.value)}
                  placeholder="e.g. Lecture 5 Recording"
                  className="w-full rounded-sm px-3 py-2 text-sm outline-none transition-colors duration-200 focus:ring-2"
                  style={{ background: t.bgCard, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: t.textSecondary }}>
                  Link URL *
                </label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={e => setLinkUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=... or https://drive.google.com/..."
                  className="w-full rounded-sm px-3 py-2 text-sm outline-none transition-colors duration-200 focus:ring-2"
                  style={{ background: t.bgCard, border: `1px solid ${t.borderStrong}`, color: t.textPrimary }}
                />
              </div>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.mp4,.mkv,.webm,.mov,.avi,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.csv,.zip,.rar,.png,.jpg,.jpeg,.webp"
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
              <div className="text-[11px] mt-1" style={{ color: t.textMuted }}>MP4, PDF, DOCX, PPTX, XLSX, ZIP, Images & All Docs · Max 500 MB</div>
            </>
          )}
        </div>

        {uploading && (
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-[11px] font-semibold" style={{ color: t.textSecondary }}>
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: t.bgInput }}>
              <div
                className="h-full transition-all duration-150"
                style={{ width: `${uploadProgress}%`, background: GOLD }}
              />
            </div>
          </div>
        )}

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
            ) : isLinkMaterial && !selectedFile ? (
              <>
                <Link2 size={13} /> Save Link Material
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
              {f.type === "MP4" ? <Video size={16} color="#1D4ED8" /> : f.type === "LINK" ? <Link2 size={16} color="#1D4ED8" /> : f.type === "DOCX" || f.type === "DOC" ? <FileType2 size={16} color="#1D4ED8" /> : <FileText size={16} color="#1D4ED8" />}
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
                  const targetUrl = f.fileUrl
                    ? /^https?:\/\//i.test(f.fileUrl)
                      ? f.fileUrl
                      : `${apiBase}${f.fileUrl}`
                    : "#";
                  window.open(targetUrl, "_blank");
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