import { useEffect, useRef, useState } from "react";
import {
  MonitorCog, Edit3, Globe, Palette, Trophy, Youtube, Upload, Save, X,
  RotateCcw, Image as ImageIcon, ExternalLink,
} from "lucide-react";
import { Card, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import {
  DEFAULT_RESULT_CARDS,
  extractYouTubeId,
  resolveResultImage,
  type ResultCardItem,
} from "../home/data";

interface Setting {
  key: string;
  value: unknown;
  category: string;
}

const DOMAIN_KEYS = ["Primary Domain", "Student Portal URL", "Faculty Portal URL", "Brand Logo", "Theme Accent Color"];
const TOGGLE_KEYS = ["Student Portal — Public Registration", "Faculty Portal — Self Content Upload", "AI Learning Assistant (Beta)", "Maintenance Mode"];
const ROLE_KEYS = [["Admin", "Full access"], ["Faculty", "Course, content & grading access"], ["Student", "Learning & assessment access"]];

export function APortalManagement({ onOpenHomepageCms }: { onOpenHomepageCms?: () => void }) {
  const { t } = useTheme();
  const notify = useToast();
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [resultCards, setResultCards] = useState<ResultCardItem[]>(DEFAULT_RESULT_CARDS);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<ResultCardItem | null>(null);
  const [savingCards, setSavingCards] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [loading, setLoading] = useState(true);

  const imgFileInputRef = useRef<HTMLInputElement>(null);
  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000";

  function load() {
    api
      .get<Setting[]>("/api/portal-settings")
      .then((res) => {
        const map: Record<string, unknown> = {};
        res.data.forEach((s) => {
          map[s.key] = s.value;
        });
        setSettings(map);
        const savedCards = map["home_results_cards"];
        if (Array.isArray(savedCards) && savedCards.length > 0) {
          setResultCards(savedCards as ResultCardItem[]);
        } else {
          setResultCards(DEFAULT_RESULT_CARDS);
        }
      })
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function saveCardsToBackend(nextCards: ResultCardItem[], successMsg: string) {
    setSavingCards(true);
    try {
      await api.put(`/api/portal-settings/${encodeURIComponent("home_results_cards")}`, {
        value: nextCards,
        category: "homepage",
      });
      const existingCms = settings["home_cms_config"] as Record<string, unknown> | undefined;
      if (existingCms && typeof existingCms === "object") {
        const existingResults = (existingCms.results as Record<string, unknown>) || {};
        const nextCms = {
          ...existingCms,
          results: { ...existingResults, cards: nextCards },
        };
        await api.put(`/api/portal-settings/${encodeURIComponent("home_cms_config")}`, {
          value: nextCms,
          category: "homepage",
        });
        setSettings((prev) => ({ ...prev, home_results_cards: nextCards, home_cms_config: nextCms }));
      } else {
        setSettings((prev) => ({ ...prev, home_results_cards: nextCards }));
      }
      setResultCards(nextCards);
      notify(successMsg);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to save homepage result cards."));
    } finally {
      setSavingCards(false);
    }
  }

  function openEditModal(index: number) {
    setEditingIndex(index);
    setEditDraft({ ...resultCards[index] });
  }

  async function handleSaveSingleCard(e: React.FormEvent) {
    e.preventDefault();
    if (editingIndex === null || !editDraft) return;
    if (!editDraft.name.trim()) {
      notify("Student name is required.");
      return;
    }
    const ytRaw = (editDraft.youtubeUrl || "").trim();
    const cleanedDraft: ResultCardItem = {
      ...editDraft,
      name: editDraft.name.trim(),
      exam: (editDraft.exam || "JEE").trim().toUpperCase(),
      detail: editDraft.detail.trim(),
      score: editDraft.score.trim(),
      description: editDraft.description.trim(),
      img: editDraft.img.trim(),
      youtubeUrl: ytRaw && !/^https?:\/\//i.test(ytRaw) ? `https://${ytRaw}` : ytRaw,
    };

    const nextCards = resultCards.map((c, idx) => (idx === editingIndex ? cleanedDraft : c));
    await saveCardsToBackend(nextCards, `Updated homepage card #${editingIndex + 1} (${cleanedDraft.name}).`);
    setEditingIndex(null);
    setEditDraft(null);
  }

  async function handleUploadImage(file: File | null) {
    if (!file || !editDraft) return;
    if (!file.type.startsWith("image/")) {
      notify("Please select a valid image file (PNG, JPG, WEBP).");
      return;
    }
    setUploadingImg(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", `Homepage Result - ${editDraft.name}`);
      formData.append("subject", "Homepage Results");
      formData.append("materialType", "Image Asset");
      formData.append("type", file.name.split(".").pop()?.toUpperCase() || "IMG");
      formData.append("chapter", "Homepage");
      formData.append("date", new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short" }));
      formData.append("size", `${Math.max(1, Math.round(file.size / 1024))} KB`);

      const token = localStorage.getItem("gcw_token") || sessionStorage.getItem("gcw_token");
      const res = await fetch(`${apiBase}/api/uploads`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      if (!res.ok) throw new Error("Image upload failed");
      const data = await res.json();
      if (data.fileUrl) {
        setEditDraft({ ...editDraft, img: data.fileUrl });
        notify("Image uploaded & attached to card! Click Save Card to publish.");
      }
    } catch (err) {
      notify(getErrorMessage(err, "Failed to upload image."));
    } finally {
      setUploadingImg(false);
      if (imgFileInputRef.current) imgFileInputRef.current.value = "";
    }
  }

  async function handleResetDefaultCards() {
    if (!window.confirm("Reset all 8 Homepage Result cards back to default sample cards?")) return;
    await saveCardsToBackend(DEFAULT_RESULT_CARDS, "Homepage result cards reset to defaults.");
  }

  async function updateDomain(key: string) {
    const current = (settings[key] as string) || "";
    const value = window.prompt(`New value for "${key}"?`, current);
    if (value === null) return;
    await api.put(`/api/portal-settings/${encodeURIComponent(key)}`, { value, category: "domain" });
    notify(`${key} updated.`);
    load();
  }

  async function flipToggle(key: string) {
    const current = Boolean(settings[key]);
    await api.put(`/api/portal-settings/${encodeURIComponent(key)}`, { value: !current, category: "toggle" });
    load();
  }

  const inputStyle = {
    background: t.bgInput,
    border: `1px solid ${t.borderStrong}`,
    color: t.textPrimary,
    outline: "none",
    width: "100%",
    padding: "7px 10px",
    fontSize: 12,
    borderRadius: 4,
  };

  if (loading) return <div className="p-6 text-center text-sm" style={{ color: t.textMuted }}>Loading…</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>
          PORTAL MANAGEMENT
        </h2>
        {onOpenHomepageCms && (
          <button
            type="button"
            onClick={onOpenHomepageCms}
            className="px-3.5 py-2 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            style={{ background: NAVY, color: "#fff" }}
          >
            <Globe size={14} style={{ color: GOLD }} /> Open Full Homepage &amp; Navbar CMS
          </button>
        )}
      </div>

      {/* HOMEPAGE "OUR STUDENTS, OUR RESULTS" 8-CARD EDITOR */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: GOLD }}>
              <Trophy size={13} /> Homepage: "Our Students, Our Results" (All 8 Cards)
            </div>
            <div className="text-[12px] mt-0.5" style={{ color: t.textMuted }}>
              Add YouTube video links, replace student photos (via upload or URL), and edit card descriptions shown live on the Homepage.
            </div>
          </div>
          <button
            type="button"
            disabled={savingCards}
            onClick={handleResetDefaultCards}
            className="px-3 py-1.5 rounded-sm text-[11px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            style={{ background: t.bgInput, color: t.textSecondary, border: `1px solid ${t.border}` }}
          >
            <RotateCcw size={12} /> Reset Defaults
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {resultCards.map((card, idx) => {
            const hasYt = Boolean((card.youtubeUrl || "").trim());
            return (
              <div
                key={card.id || idx}
                className="rounded-sm overflow-hidden flex flex-col justify-between"
                style={{ background: t.bgInput, border: `1px solid ${t.border}` }}
              >
                <div>
                  <div className="relative h-28 overflow-hidden bg-black/10">
                    <img
                      src={resolveResultImage(card.img, apiBase)}
                      alt={card.name}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold"
                      style={{ background: NAVY, color: "#fff" }}
                    >
                      Card #{idx + 1}
                    </span>
                    <span
                      className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold"
                      style={{ background: GOLD, color: NAVY }}
                    >
                      {card.exam}
                    </span>
                  </div>
                  <div className="p-3 space-y-1">
                    <div className="text-xs font-bold truncate" style={{ color: t.textPrimary }}>
                      {card.name} <span style={{ color: GOLD }}>({card.detail})</span>
                    </div>
                    <div className="text-[11px] font-semibold" style={{ color: t.textMuted }}>
                      {card.score}
                    </div>
                    <p className="text-[11px] line-clamp-2" style={{ color: t.textSecondary }}>
                      {card.description || "No description set"}
                    </p>
                    <div className="pt-1 flex items-center gap-1 text-[10px] font-semibold">
                      <Youtube size={12} color={hasYt ? "#DC2626" : t.textMuted} />
                      <span className="truncate" style={{ color: hasYt ? "#DC2626" : t.textMuted }}>
                        {hasYt ? card.youtubeUrl : "No YouTube link added"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-3 pb-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(idx)}
                    className="w-full py-1.5 rounded-sm text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{ background: GOLD, color: NAVY }}
                  >
                    <Edit3 size={12} /> Edit Card #{idx + 1}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5" style={{ color: t.textMuted }}>
          <Globe size={12} /> Domains & Branding
        </div>
        {DOMAIN_KEYS.map((l) => (
          <div key={l} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
            <span className="text-[12px]" style={{ color: t.textSecondary }}>{l}</span>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium" style={{ color: t.textPrimary }}>{(settings[l] as string) || "Not set"}</span>
              <ActionBtn small onClick={() => updateDomain(l)}><Edit3 size={10} /></ActionBtn>
            </div>
          </div>
        ))}
      </Card>

      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5" style={{ color: t.textMuted }}>
          <MonitorCog size={12} /> Portal Feature Toggles
        </div>
        {TOGGLE_KEYS.map((label) => {
          const on = Boolean(settings[label]);
          return (
            <div key={label} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
              <span className="text-[12px]" style={{ color: t.textSecondary }}>{label}</span>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => flipToggle(label)}
                className="w-10 h-5 rounded-full flex items-center px-0.5 cursor-pointer transition-colors"
                style={{ background: on ? GOLD : t.border }}
              >
                <div className="w-4 h-4 rounded-full bg-white transition-all" style={{ marginLeft: on ? "auto" : 0 }} />
              </button>
            </div>
          );
        })}
      </Card>

      <Card className="p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5" style={{ color: t.textMuted }}>
          <Palette size={12} /> Role & Access Templates
        </div>
        {ROLE_KEYS.map(([role, desc]) => (
          <div key={role} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: t.divider }}>
            <div>
              <div className="text-[12px] font-semibold" style={{ color: t.textPrimary }}>{role}</div>
              <div className="text-[10px]" style={{ color: t.textMuted }}>{desc}</div>
            </div>
            <ActionBtn small>Manage Permissions</ActionBtn>
          </div>
        ))}
      </Card>

      {/* EDIT RESULT CARD MODAL */}
      {editingIndex !== null && editDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div
            className="w-full max-w-lg rounded-md shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto page-enter"
            style={{ background: t.bgCard, border: `1px solid ${t.borderStrong}` }}
          >
            <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: t.divider }}>
              <h3 className="font-bold text-sm" style={{ color: t.textPrimary }}>
                Edit Homepage Result Card #{editingIndex + 1}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingIndex(null);
                  setEditDraft(null);
                }}
                className="cursor-pointer"
                style={{ color: t.textMuted }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveSingleCard} className="p-4 space-y-3">
              {/* Image Preview + Replace via Upload or URL */}
              <div className="flex flex-col sm:flex-row gap-3 items-start p-3 rounded" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
                <img
                  src={resolveResultImage(editDraft.img, apiBase)}
                  alt={editDraft.name}
                  className="w-28 h-24 object-cover rounded shrink-0 bg-black/10"
                />
                <div className="flex-1 w-full space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[11px] font-bold flex items-center gap-1" style={{ color: t.textSecondary }}>
                      <ImageIcon size={12} /> Replace Image (Upload or URL)
                    </label>
                    <input
                      ref={imgFileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadImage(e.target.files?.[0] ?? null)}
                    />
                    <button
                      type="button"
                      disabled={uploadingImg}
                      onClick={() => imgFileInputRef.current?.click()}
                      className="px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                      style={{ background: NAVY, color: "#fff" }}
                    >
                      <Upload size={11} />
                      {uploadingImg ? "Uploading..." : "Upload Photo"}
                    </button>
                  </div>
                  <input
                    value={editDraft.img}
                    onChange={(e) => setEditDraft({ ...editDraft, img: e.target.value })}
                    placeholder="Paste image URL (https://...) or Unsplash photo ID"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                    Student Name *
                  </label>
                  <input
                    value={editDraft.name}
                    onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                    Exam Tag
                  </label>
                  <select
                    value={["JEE", "NEET", "CUET", "GATE"].includes(editDraft.exam) ? editDraft.exam : "JEE"}
                    onChange={(e) => setEditDraft({ ...editDraft, exam: e.target.value })}
                    style={inputStyle}
                  >
                    <option value="JEE">JEE</option>
                    <option value="NEET">NEET</option>
                    <option value="CUET">CUET</option>
                    <option value="GATE">GATE</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                    Rank / Achievement
                  </label>
                  <input
                    value={editDraft.detail}
                    onChange={(e) => setEditDraft({ ...editDraft, detail: e.target.value })}
                    placeholder="e.g. AIR 47"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                    Score / Percentile
                  </label>
                  <input
                    value={editDraft.score}
                    onChange={(e) => setEditDraft({ ...editDraft, score: e.target.value })}
                    placeholder="e.g. 99.8 %ile"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Card Description
                </label>
                <textarea
                  rows={3}
                  value={editDraft.description}
                  onChange={(e) => setEditDraft({ ...editDraft, description: e.target.value })}
                  placeholder="Write student story, strategy, or result highlight..."
                  style={inputStyle}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold flex items-center gap-1" style={{ color: t.textSecondary }}>
                    <Youtube size={13} color="#DC2626" /> YouTube Video Link
                  </label>
                  {editDraft.youtubeUrl && (
                    <a
                      href={editDraft.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-bold flex items-center gap-1 hover:underline"
                      style={{ color: GOLD }}
                    >
                      <ExternalLink size={10} /> Test Link
                    </a>
                  )}
                </div>
                <input
                  value={editDraft.youtubeUrl}
                  onChange={(e) => setEditDraft({ ...editDraft, youtubeUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  style={inputStyle}
                />
                {editDraft.youtubeUrl.trim() && (
                  <p
                    className="text-[10px] mt-1 font-medium"
                    style={{ color: extractYouTubeId(editDraft.youtubeUrl) ? "#15803D" : LIVE_RED }}
                  >
                    {extractYouTubeId(editDraft.youtubeUrl)
                      ? "✓ Valid YouTube video detected — will play inside homepage modal."
                      : "Non-YouTube / custom URL — clicking Watch will open link in a new tab."}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingIndex(null);
                    setEditDraft(null);
                  }}
                  className="px-4 py-2 rounded-sm text-xs font-bold cursor-pointer"
                  style={{ background: t.bgInput, color: t.textSecondary, border: `1px solid ${t.border}` }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCards}
                  className="px-4 py-2 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  style={{ background: GOLD, color: NAVY }}
                >
                  <Save size={13} />
                  {savingCards ? "Saving..." : "Save Card"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
