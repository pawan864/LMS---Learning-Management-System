import { useEffect, useRef, useState } from "react";
import {
  Globe, Save, RotateCcw, Plus, Trash2, ArrowUp, ArrowDown, Upload, Eye, EyeOff,
  Youtube, ExternalLink, Layers, Trophy, Menu, Layout, BookOpen, MessageSquareQuote, CreditCard,
} from "lucide-react";
import { Card } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useToast } from "../../lib/toast";
import { api, getErrorMessage } from "../../lib/api";
import {
  DEFAULT_HOME_CMS,
  mergeHomeCms,
  resolveResultImage,
  type HomeCmsConfig,
} from "../home/cms";
import { extractYouTubeId } from "../home/data";
import type { NavAction } from "../home/sections/navbarMenus";

interface SettingRow {
  key: string;
  value: unknown;
}

type EditorTab =
  | "navbar"
  | "hero"
  | "resources"
  | "results"
  | "programs"
  | "about"
  | "footer";

const TABS: { id: EditorTab; label: string; icon: React.ElementType }[] = [
  { id: "navbar", label: "Navbar & Cards", icon: Menu },
  { id: "hero", label: "Hero & Ticker", icon: Layout },
  { id: "resources", label: "Study Resources & Platforms", icon: Layers },
  { id: "results", label: "Our Results (8 Cards & YouTube)", icon: Trophy },
  { id: "programs", label: "Programs & Features", icon: BookOpen },
  { id: "about", label: "About, Stories & FAQ", icon: MessageSquareQuote },
  { id: "footer", label: "Pricing, CTA & Footer", icon: CreditCard },
];

export function AHomepageEditor() {
  const { t } = useTheme();
  const notify = useToast();
  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const [cms, setCms] = useState<HomeCmsConfig>(DEFAULT_HOME_CMS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<EditorTab>("navbar");
  const [selectedMenuHref, setSelectedMenuHref] = useState<string>("#study-resources");
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const pendingUploadCbRef = useRef<((url: string) => void) | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api
      .get<SettingRow[]>("/api/portal-settings")
      .then((res) => {
        const map = new Map(res.data.map((s) => [s.key, s.value]));
        const savedCms = map.get("home_cms_config") as Partial<HomeCmsConfig> | undefined;
        const savedCards = map.get("home_results_cards") as HomeCmsConfig["results"]["cards"] | undefined;
        setCms(mergeHomeCms(savedCms, savedCards));
      })
      .catch((err) => notify(getErrorMessage(err, "Failed to load Homepage CMS settings.")))
      .finally(() => setLoading(false));
  }, []);

  async function saveCms(nextCms: HomeCmsConfig = cms, msg = "Homepage CMS saved! Live homepage updated.") {
    setSaving(true);
    try {
      await Promise.all([
        api.put(`/api/portal-settings/${encodeURIComponent("home_cms_config")}`, {
          value: nextCms,
          category: "homepage",
        }),
        api.put(`/api/portal-settings/${encodeURIComponent("home_results_cards")}`, {
          value: nextCms.results.cards,
          category: "homepage",
        }),
      ]);
      setCms(nextCms);
      notify(msg);
    } catch (err) {
      notify(getErrorMessage(err, "Failed to save Homepage CMS changes."));
    } finally {
      setSaving(false);
    }
  }

  async function handleResetAll() {
    if (!window.confirm("Reset the entire Homepage & Navbar back to default content?")) return;
    await saveCms(DEFAULT_HOME_CMS, "Homepage reset to default content.");
  }

  function triggerImageUpload(key: string, onSuccess: (url: string) => void) {
    setUploadingKey(key);
    pendingUploadCbRef.current = onSuccess;
    fileInputRef.current?.click();
  }

  async function handleFileChosen(file: File | null) {
    const cb = pendingUploadCbRef.current;
    if (!file || !cb) {
      setUploadingKey(null);
      return;
    }
    if (!file.type.startsWith("image/")) {
      notify("Please select a valid image file.");
      setUploadingKey(null);
      return;
    }
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", `Homepage Asset - ${file.name}`);
      formData.append("subject", "Homepage CMS");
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
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      if (data.fileUrl) {
        cb(data.fileUrl);
        notify("Image uploaded! Click Save All Changes to publish.");
      }
    } catch (err) {
      notify(getErrorMessage(err, "Failed to upload image."));
    } finally {
      setUploadingKey(null);
      pendingUploadCbRef.current = null;
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const inputStyle = {
    background: t.bgInput,
    border: `1px solid ${t.borderStrong}`,
    color: t.textPrimary,
    outline: "none",
    width: "100%",
    padding: "6px 10px",
    fontSize: 12,
    borderRadius: 4,
  };

  function SectionVisToggle({
    label,
    visible,
    onToggle,
  }: {
    label: string;
    visible: boolean;
    onToggle: () => void;
  }) {
    return (
      <div className="flex items-center justify-between p-3 rounded-sm mb-3" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
        <span className="text-xs font-bold" style={{ color: t.textPrimary }}>
          {label} Visibility on Homepage
        </span>
        <button
          type="button"
          onClick={onToggle}
          className="px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          style={{
            background: visible ? "#F0FDF4" : "#FEF2F2",
            color: visible ? "#15803D" : LIVE_RED,
            border: `1px solid ${visible ? "#86EFAC" : "#FCA5A5"}`,
          }}
        >
          {visible ? <Eye size={12} /> : <EyeOff size={12} />}
          {visible ? "Visible" : "Hidden"}
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-8 text-center text-xs" style={{ color: t.textMuted }}>
        Loading Homepage CMS…
      </div>
    );
  }

  const menuCols = cms.navbar.megaMenus[selectedMenuHref] || [];

  function setMenuCols(nextCols: typeof menuCols) {
    setCms((prev) => ({
      ...prev,
      navbar: {
        ...prev.navbar,
        megaMenus: {
          ...prev.navbar.megaMenus,
          [selectedMenuHref]: nextCols,
        },
      },
    }));
  }

  function formatActionValue(a: NavAction): string {
    if (a.type === "scroll") return a.href;
    if (a.type === "href") return a.url;
    if (a.type === "notify") return a.message;
    return "";
  }

  function makeAction(type: NavAction["type"], val: string): NavAction {
    if (type === "scroll") return { type: "scroll", href: val || "#top" };
    if (type === "href") return { type: "href", url: val || "https://" };
    if (type === "notify") return { type: "notify", message: val || "Info" };
    if (type === "login") return { type: "login" };
    return { type: "register" };
  }

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFileChosen(e.target.files?.[0] ?? null)}
      />

      {/* TOP BAR */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2
              className="font-black text-xl flex items-center gap-2"
              style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}
            >
              <Globe size={18} color={GOLD} /> COMPLETE HOMEPAGE &amp; NAVBAR CMS
            </h2>
            <p className="text-[12px]" style={{ color: t.textMuted }}>
              Edit, add, remove, hide sections, replace images, update links, and manage every Navbar dropdown card live.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleResetAll}
              className="px-3 py-2 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              style={{ background: t.bgInput, color: t.textSecondary, border: `1px solid ${t.border}` }}
            >
              <RotateCcw size={13} /> Reset Defaults
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveCms()}
              className="px-4 py-2 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              style={{ background: GOLD, color: NAVY }}
            >
              <Save size={13} /> {saving ? "Saving..." : "Save All Changes"}
            </button>
          </div>
        </div>
      </Card>

      {/* TABS */}
      <div className="flex flex-wrap gap-2">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className="px-3 py-2 rounded-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            style={{
              background: tab === id ? GOLD : t.bgCard,
              color: tab === id ? NAVY : t.textSecondary,
              border: `1px solid ${tab === id ? GOLD : t.border}`,
            }}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      {/* ============================================================
          TAB 1: NAVBAR & DROPDOWN CARDS
      ============================================================ */}
      {tab === "navbar" && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: GOLD }}>
              Brand &amp; Top Navbar Links
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Logo Short Badge
                </label>
                <input
                  value={cms.navbar.brandShort}
                  onChange={(e) =>
                    setCms({ ...cms, navbar: { ...cms.navbar, brandShort: e.target.value } })
                  }
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>
                  Brand Name
                </label>
                <input
                  value={cms.navbar.brandName}
                  onChange={(e) =>
                    setCms({ ...cms, navbar: { ...cms.navbar, brandName: e.target.value } })
                  }
                  style={inputStyle}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs font-bold" style={{ color: t.textPrimary }}>
                Navbar Items ({cms.navbar.links.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setCms({
                    ...cms,
                    navbar: {
                      ...cms.navbar,
                      links: [
                        ...cms.navbar.links,
                        { id: `nav-${Date.now()}`, href: "#study-resources", label: "New Nav Item", visible: true },
                      ],
                    },
                  })
                }
                className="px-3 py-1 rounded text-xs font-bold flex items-center gap-1 cursor-pointer"
                style={{ background: GOLD, color: NAVY }}
              >
                <Plus size={12} /> Add Nav Link
              </button>
            </div>

            <div className="space-y-2">
              {cms.navbar.links.map((l, idx) => (
                <div
                  key={l.id || idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded"
                  style={{ background: t.bgInput, border: `1px solid ${t.border}` }}
                >
                  <div className="sm:col-span-4">
                    <input
                      value={l.label}
                      onChange={(e) => {
                        const links = [...cms.navbar.links];
                        links[idx] = { ...l, label: e.target.value };
                        setCms({ ...cms, navbar: { ...cms.navbar, links } });
                      }}
                      placeholder="Nav Label"
                      style={inputStyle}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      value={l.href}
                      onChange={(e) => {
                        const links = [...cms.navbar.links];
                        links[idx] = { ...l, href: e.target.value };
                        setCms({ ...cms, navbar: { ...cms.navbar, links } });
                      }}
                      placeholder="#section or https://..."
                      style={inputStyle}
                    />
                  </div>
                  <div className="sm:col-span-4 flex flex-wrap items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const links = [...cms.navbar.links];
                        links[idx] = { ...l, visible: !l.visible };
                        setCms({ ...cms, navbar: { ...cms.navbar, links } });
                      }}
                      className="px-2 py-1 rounded text-[11px] font-bold cursor-pointer"
                      style={{
                        background: l.visible ? "#F0FDF4" : "#FEF2F2",
                        color: l.visible ? "#15803D" : LIVE_RED,
                      }}
                    >
                      {l.visible ? "Shown" : "Hidden"}
                    </button>
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const links = [...cms.navbar.links];
                          [links[idx - 1], links[idx]] = [links[idx], links[idx - 1]];
                          setCms({ ...cms, navbar: { ...cms.navbar, links } });
                        }}
                        className="p-1.5 rounded cursor-pointer"
                        style={{ background: t.bgCard, color: t.textMuted }}
                      >
                        <ArrowUp size={12} />
                      </button>
                    )}
                    {idx < cms.navbar.links.length - 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const links = [...cms.navbar.links];
                          [links[idx], links[idx + 1]] = [links[idx + 1], links[idx]];
                          setCms({ ...cms, navbar: { ...cms.navbar, links } });
                        }}
                        className="p-1.5 rounded cursor-pointer"
                        style={{ background: t.bgCard, color: t.textMuted }}
                      >
                        <ArrowDown size={12} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedMenuHref(l.href)}
                      className="px-2 py-1 rounded text-[11px] font-bold cursor-pointer"
                      style={{ background: NAVY, color: "#fff" }}
                    >
                      Edit Dropdown
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const links = cms.navbar.links.filter((_, i) => i !== idx);
                        setCms({ ...cms, navbar: { ...cms.navbar, links } });
                      }}
                      className="p-1.5 rounded cursor-pointer"
                      style={{ color: LIVE_RED }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* NAVBAR MEGA MENU DROPDOWN EDITOR */}
          <Card className="p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider" style={{ color: GOLD }}>
                  Navbar Dropdown Card Editor (Mega-Menu Columns &amp; Links)
                </div>
                <p className="text-[11px]" style={{ color: t.textMuted }}>
                  Edit, add, or remove columns, headings, item text, and destination links inside any navbar dropdown card.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedMenuHref}
                  onChange={(e) => setSelectedMenuHref(e.target.value)}
                  style={{ ...inputStyle, width: "auto" }}
                >
                  {cms.navbar.links.map((l) => (
                    <option key={l.id || l.href} value={l.href}>
                      {l.label} ({l.href})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setMenuCols([
                      ...menuCols,
                      {
                        sections: [
                          {
                            title: "New Column Section",
                            items: [{ label: "New Item", action: { type: "scroll", href: "#study-resources" } }],
                          },
                        ],
                      },
                    ])
                  }
                  className="px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                  style={{ background: GOLD, color: NAVY }}
                >
                  <Plus size={12} /> Add Column
                </button>
              </div>
            </div>

            {menuCols.length === 0 ? (
              <p className="text-xs py-4" style={{ color: t.textMuted }}>
                No dropdown card configured for "{selectedMenuHref}". Click "+ Add Column" to create one.
              </p>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {menuCols.map((col, colIdx) => (
                  <div key={colIdx} className="p-3 rounded space-y-3" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold" style={{ color: t.textPrimary }}>
                        Column {colIdx + 1}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...menuCols];
                            next[colIdx] = {
                              sections: [
                                ...col.sections,
                                { title: "New Group", items: [{ label: "New Link", action: { type: "scroll", href: "#top" } }] },
                              ],
                            };
                            setMenuCols(next);
                          }}
                          className="text-[11px] font-bold cursor-pointer"
                          style={{ color: GOLD }}
                        >
                          + Group
                        </button>
                        <button
                          type="button"
                          onClick={() => setMenuCols(menuCols.filter((_, i) => i !== colIdx))}
                          className="text-[11px] font-bold cursor-pointer"
                          style={{ color: LIVE_RED }}
                        >
                          Remove Col
                        </button>
                      </div>
                    </div>

                    {col.sections.map((sec, secIdx) => (
                      <div key={secIdx} className="p-2.5 rounded space-y-2" style={{ background: t.bgCard, border: `1px solid ${t.border}` }}>
                        <div className="flex items-center gap-2">
                          <input
                            value={sec.title || ""}
                            onChange={(e) => {
                              const next = [...menuCols];
                              next[colIdx].sections[secIdx] = { ...sec, title: e.target.value };
                              setMenuCols(next);
                            }}
                            placeholder="Group Heading (optional)"
                            style={inputStyle}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...menuCols];
                              next[colIdx].sections = col.sections.filter((_, i) => i !== secIdx);
                              setMenuCols(next);
                            }}
                            className="p-1.5 cursor-pointer"
                            style={{ color: LIVE_RED }}
                            title="Delete Group"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          {sec.items.map((item, itemIdx) => (
                            <div key={itemIdx} className="grid grid-cols-12 gap-1.5 items-center">
                              <div className="col-span-5">
                                <input
                                  value={item.label}
                                  onChange={(e) => {
                                    const next = [...menuCols];
                                    next[colIdx].sections[secIdx].items[itemIdx] = { ...item, label: e.target.value };
                                    setMenuCols(next);
                                  }}
                                  placeholder="Item label"
                                  style={inputStyle}
                                />
                              </div>
                              <div className="col-span-3">
                                <select
                                  value={item.action.type}
                                  onChange={(e) => {
                                    const next = [...menuCols];
                                    next[colIdx].sections[secIdx].items[itemIdx] = {
                                      ...item,
                                      action: makeAction(e.target.value as NavAction["type"], formatActionValue(item.action)),
                                    };
                                    setMenuCols(next);
                                  }}
                                  style={inputStyle}
                                >
                                  <option value="scroll">Scroll #</option>
                                  <option value="href">External URL</option>
                                  <option value="login">Login</option>
                                  <option value="register">Register</option>
                                  <option value="notify">Popup Notice</option>
                                </select>
                              </div>
                              <div className="col-span-3">
                                {(item.action.type === "scroll" || item.action.type === "href" || item.action.type === "notify") && (
                                  <input
                                    value={formatActionValue(item.action)}
                                    onChange={(e) => {
                                      const next = [...menuCols];
                                      next[colIdx].sections[secIdx].items[itemIdx] = {
                                        ...item,
                                        action: makeAction(item.action.type, e.target.value),
                                      };
                                      setMenuCols(next);
                                    }}
                                    placeholder={item.action.type === "href" ? "https://..." : "#section"}
                                    style={inputStyle}
                                  />
                                )}
                              </div>
                              <div className="col-span-1 text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = [...menuCols];
                                    next[colIdx].sections[secIdx].items = sec.items.filter((_, i) => i !== itemIdx);
                                    setMenuCols(next);
                                  }}
                                  className="p-1 cursor-pointer"
                                  style={{ color: LIVE_RED }}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...menuCols];
                              next[colIdx].sections[secIdx].items.push({
                                label: "New Resource Link",
                                action: { type: "scroll", href: "#study-resources" },
                              });
                              setMenuCols(next);
                            }}
                            className="text-[11px] font-bold cursor-pointer"
                            style={{ color: GOLD }}
                          >
                            + Add Card Item
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ============================================================
          TAB 2: HERO & TICKER
      ============================================================ */}
      {tab === "hero" && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: GOLD }}>
              Hero Banner Content &amp; Stats
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>Badge</label>
                <input value={cms.hero.badge} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, badge: e.target.value } })} style={inputStyle} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>Primary CTA</label>
                  <input value={cms.hero.primaryBtn} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, primaryBtn: e.target.value } })} style={inputStyle} />
                </div>
                <div>
                  <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>Secondary CTA</label>
                  <input value={cms.hero.secondaryBtn} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, secondaryBtn: e.target.value } })} style={inputStyle} />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>Headline Line 1</label>
                <input value={cms.hero.titleLine1} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, titleLine1: e.target.value } })} style={inputStyle} />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>Headline Line 2</label>
                <input value={cms.hero.titleLine2} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, titleLine2: e.target.value } })} style={inputStyle} />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{ color: t.textSecondary }}>Subtitle</label>
              <textarea rows={2} value={cms.hero.subtitle} onChange={(e) => setCms({ ...cms, hero: { ...cms.hero, subtitle: e.target.value } })} style={inputStyle} />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold" style={{ color: t.textSecondary }}>
                  Hero Carousel Slides ({cms.hero.slides.length})
                </label>
                <button
                  type="button"
                  onClick={() => setCms({ ...cms, hero: { ...cms.hero, slides: [...cms.hero.slides, ""] } })}
                  className="text-[11px] font-bold cursor-pointer"
                  style={{ color: GOLD }}
                >
                  + Add Slide
                </button>
              </div>
              <div className="space-y-2">
                {cms.hero.slides.map((src, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <img src={resolveResultImage(src, apiBase)} alt="" className="w-12 h-9 object-cover rounded shrink-0" />
                    <input
                      value={src}
                      onChange={(e) => {
                        const slides = [...cms.hero.slides];
                        slides[i] = e.target.value;
                        setCms({ ...cms, hero: { ...cms.hero, slides } });
                      }}
                      placeholder="Image URL"
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        triggerImageUpload(`hero-slide-${i}`, (url) => {
                          const slides = [...cms.hero.slides];
                          slides[i] = url;
                          setCms((prev) => ({ ...prev, hero: { ...prev.hero, slides } }));
                        })
                      }
                      className="px-2.5 py-1.5 rounded text-[11px] font-bold shrink-0 cursor-pointer"
                      style={{ background: NAVY, color: "#fff" }}
                    >
                      {uploadingKey === `hero-slide-${i}` ? "..." : <Upload size={12} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCms({ ...cms, hero: { ...cms.hero, slides: cms.hero.slides.filter((_, idx) => idx !== i) } })}
                      className="p-1.5 cursor-pointer"
                      style={{ color: LIVE_RED }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold" style={{ color: t.textSecondary }}>Hero Counters</label>
                <button
                  type="button"
                  onClick={() => setCms({ ...cms, hero: { ...cms.hero, stats: [...cms.hero.stats, { value: "100%", label: "New Stat" }] } })}
                  className="text-[11px] font-bold cursor-pointer"
                  style={{ color: GOLD }}
                >
                  + Add Stat
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {cms.hero.stats.map((st, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <input
                      value={st.value}
                      onChange={(e) => {
                        const stats = [...cms.hero.stats];
                        stats[i] = { ...st, value: e.target.value };
                        setCms({ ...cms, hero: { ...cms.hero, stats } });
                      }}
                      style={{ ...inputStyle, width: "35%" }}
                    />
                    <input
                      value={st.label}
                      onChange={(e) => {
                        const stats = [...cms.hero.stats];
                        stats[i] = { ...st, label: e.target.value };
                        setCms({ ...cms, hero: { ...cms.hero, stats } });
                      }}
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={() => setCms({ ...cms, hero: { ...cms.hero, stats: cms.hero.stats.filter((_, idx) => idx !== i) } })}
                      className="p-1 cursor-pointer"
                      style={{ color: LIVE_RED }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-4 space-y-3">
            <SectionVisToggle
              label="Top Scrolling Ticker Strip"
              visible={cms.ticker.visible}
              onToggle={() => setCms({ ...cms, ticker: { ...cms.ticker, visible: !cms.ticker.visible } })}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: t.textPrimary }}>Ticker Announcements ({cms.ticker.items.length})</span>
              <button
                type="button"
                onClick={() =>
                  setCms({
                    ...cms,
                    ticker: {
                      ...cms.ticker,
                      items: [
                        ...cms.ticker.items,
                        { id: `ticker-${Date.now()}`, title: "New Topper / Batch Update", date: "Today", color: "#1D4ED8", bg: "#EFF6FF" },
                      ],
                    },
                  })
                }
                className="px-3 py-1 rounded text-xs font-bold cursor-pointer"
                style={{ background: GOLD, color: NAVY }}
              >
                + Add Ticker Item
              </button>
            </div>
            <div className="space-y-2">
              {cms.ticker.items.map((item, i) => (
                <div key={item.id || i} className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-7">
                    <input
                      value={item.title}
                      onChange={(e) => {
                        const items = [...cms.ticker.items];
                        items[i] = { ...item, title: e.target.value };
                        setCms({ ...cms, ticker: { ...cms.ticker, items } });
                      }}
                      style={inputStyle}
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      value={item.date}
                      onChange={(e) => {
                        const items = [...cms.ticker.items];
                        items[i] = { ...item, date: e.target.value };
                        setCms({ ...cms, ticker: { ...cms.ticker, items } });
                      }}
                      style={inputStyle}
                    />
                  </div>
                  <div className="col-span-1">
                    <input
                      type="color"
                      value={item.color}
                      onChange={(e) => {
                        const items = [...cms.ticker.items];
                        items[i] = { ...item, color: e.target.value };
                        setCms({ ...cms, ticker: { ...cms.ticker, items } });
                      }}
                      className="w-full h-8 rounded cursor-pointer"
                    />
                  </div>
                  <div className="col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() => setCms({ ...cms, ticker: { ...cms.ticker, items: cms.ticker.items.filter((_, idx) => idx !== i) } })}
                      className="p-1.5 cursor-pointer"
                      style={{ color: LIVE_RED }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============================================================
          TAB 3: STUDY RESOURCES & PLATFORMS
      ============================================================ */}
      {tab === "resources" && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <SectionVisToggle
              label="Study Resources Section"
              visible={cms.studyResources.visible}
              onToggle={() => setCms({ ...cms, studyResources: { ...cms.studyResources, visible: !cms.studyResources.visible } })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input value={cms.studyResources.eyebrow} onChange={(e) => setCms({ ...cms, studyResources: { ...cms.studyResources, eyebrow: e.target.value } })} placeholder="Eyebrow" style={inputStyle} />
              <input value={cms.studyResources.heading} onChange={(e) => setCms({ ...cms, studyResources: { ...cms.studyResources, heading: e.target.value } })} placeholder="Heading" style={inputStyle} />
              <input value={cms.studyResources.subtitle} onChange={(e) => setCms({ ...cms, studyResources: { ...cms.studyResources, subtitle: e.target.value } })} placeholder="Subtitle" style={inputStyle} />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs font-bold" style={{ color: t.textPrimary }}>
                Study Resource Cards ({cms.studyResources.cards.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setCms({
                    ...cms,
                    studyResources: {
                      ...cms.studyResources,
                      cards: [
                        ...cms.studyResources.cards,
                        {
                          id: `res-${Date.now()}`,
                          category: "More",
                          badge: "New",
                          title: "New Study Resource",
                          desc: "Resource description...",
                          highlights: ["Highlight 1", "Highlight 2"],
                          iconName: "FileText",
                          color: "#1D4ED8",
                          linkUrl: "",
                        },
                      ],
                    },
                  })
                }
                className="px-3 py-1 rounded text-xs font-bold flex items-center gap-1 cursor-pointer"
                style={{ background: GOLD, color: NAVY }}
              >
                <Plus size={12} /> Add Resource Card
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cms.studyResources.cards.map((card, i) => (
                <div key={card.id || i} className="p-3 rounded space-y-2" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold" style={{ color: GOLD }}>Card #{i + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setCms({
                          ...cms,
                          studyResources: { ...cms.studyResources, cards: cms.studyResources.cards.filter((_, idx) => idx !== i) },
                        })
                      }
                      className="text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      style={{ color: LIVE_RED }}
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={card.category}
                      onChange={(e) => {
                        const cards = [...cms.studyResources.cards];
                        cards[i] = { ...card, category: e.target.value };
                        setCms({ ...cms, studyResources: { ...cms.studyResources, cards } });
                      }}
                      placeholder="Category (PDF Notes / PYQs / PPT...)"
                      style={inputStyle}
                    />
                    <input
                      value={card.badge}
                      onChange={(e) => {
                        const cards = [...cms.studyResources.cards];
                        cards[i] = { ...card, badge: e.target.value };
                        setCms({ ...cms, studyResources: { ...cms.studyResources, cards } });
                      }}
                      placeholder="Badge"
                      style={inputStyle}
                    />
                  </div>
                  <input
                    value={card.title}
                    onChange={(e) => {
                      const cards = [...cms.studyResources.cards];
                      cards[i] = { ...card, title: e.target.value };
                      setCms({ ...cms, studyResources: { ...cms.studyResources, cards } });
                    }}
                    placeholder="Card Title"
                    style={inputStyle}
                  />
                  <textarea
                    rows={2}
                    value={card.desc}
                    onChange={(e) => {
                      const cards = [...cms.studyResources.cards];
                      cards[i] = { ...card, desc: e.target.value };
                      setCms({ ...cms, studyResources: { ...cms.studyResources, cards } });
                    }}
                    placeholder="Description"
                    style={inputStyle}
                  />
                  <input
                    value={card.highlights.join(", ")}
                    onChange={(e) => {
                      const cards = [...cms.studyResources.cards];
                      cards[i] = { ...card, highlights: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) };
                      setCms({ ...cms, studyResources: { ...cms.studyResources, cards } });
                    }}
                    placeholder="Bullet highlights (comma-separated)"
                    style={inputStyle}
                  />
                  <input
                    value={card.linkUrl || ""}
                    onChange={(e) => {
                      const cards = [...cms.studyResources.cards];
                      cards[i] = { ...card, linkUrl: e.target.value };
                      setCms({ ...cms, studyResources: { ...cms.studyResources, cards } });
                    }}
                    placeholder="Direct Link URL (optional, defaults to Portal Login)"
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 space-y-3">
            <SectionVisToggle
              label="Platforms Section"
              visible={cms.platforms.visible}
              onToggle={() => setCms({ ...cms, platforms: { ...cms.platforms, visible: !cms.platforms.visible } })}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: t.textPrimary }}>Platform Cards ({cms.platforms.cards.length})</span>
              <button
                type="button"
                onClick={() =>
                  setCms({
                    ...cms,
                    platforms: {
                      ...cms.platforms,
                      cards: [
                        ...cms.platforms.cards,
                        { id: `plat-${Date.now()}`, name: "New Platform", tag: "Tool", desc: "Platform summary...", features: ["Feature 1"], iconName: "Monitor", color: "#1D4ED8", linkUrl: "" },
                      ],
                    },
                  })
                }
                className="px-3 py-1 rounded text-xs font-bold cursor-pointer"
                style={{ background: GOLD, color: NAVY }}
              >
                + Add Platform Card
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cms.platforms.cards.map((plat, i) => (
                <div key={plat.id || i} className="p-3 rounded space-y-2" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold" style={{ color: GOLD }}>{plat.name}</span>
                    <button
                      type="button"
                      onClick={() => setCms({ ...cms, platforms: { ...cms.platforms, cards: cms.platforms.cards.filter((_, idx) => idx !== i) } })}
                      className="text-[11px] font-bold cursor-pointer"
                      style={{ color: LIVE_RED }}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={plat.name}
                      onChange={(e) => {
                        const cards = [...cms.platforms.cards];
                        cards[i] = { ...plat, name: e.target.value };
                        setCms({ ...cms, platforms: { ...cms.platforms, cards } });
                      }}
                      style={inputStyle}
                    />
                    <input
                      value={plat.tag}
                      onChange={(e) => {
                        const cards = [...cms.platforms.cards];
                        cards[i] = { ...plat, tag: e.target.value };
                        setCms({ ...cms, platforms: { ...cms.platforms, cards } });
                      }}
                      style={inputStyle}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={plat.desc}
                    onChange={(e) => {
                      const cards = [...cms.platforms.cards];
                      cards[i] = { ...plat, desc: e.target.value };
                      setCms({ ...cms, platforms: { ...cms.platforms, cards } });
                    }}
                    style={inputStyle}
                  />
                  <input
                    value={plat.features.join(", ")}
                    onChange={(e) => {
                      const cards = [...cms.platforms.cards];
                      cards[i] = { ...plat, features: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) };
                      setCms({ ...cms, platforms: { ...cms.platforms, cards } });
                    }}
                    placeholder="Features (comma-separated)"
                    style={inputStyle}
                  />
                  <input
                    value={plat.linkUrl || ""}
                    onChange={(e) => {
                      const cards = [...cms.platforms.cards];
                      cards[i] = { ...plat, linkUrl: e.target.value };
                      setCms({ ...cms, platforms: { ...cms.platforms, cards } });
                    }}
                    placeholder="Custom Launch Link URL (optional)"
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============================================================
          TAB 4: OUR STUDENTS, OUR RESULTS (8 CARDS + YOUTUBE + IMAGE + DESC)
      ============================================================ */}
      {tab === "results" && (
        <Card className="p-4 space-y-4">
          <SectionVisToggle
            label="Our Students, Our Results Section"
            visible={cms.results.visible}
            onToggle={() => setCms({ ...cms, results: { ...cms.results, visible: !cms.results.visible } })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input value={cms.results.eyebrow} onChange={(e) => setCms({ ...cms, results: { ...cms.results, eyebrow: e.target.value } })} placeholder="Eyebrow" style={inputStyle} />
            <input value={cms.results.heading} onChange={(e) => setCms({ ...cms, results: { ...cms.results, heading: e.target.value } })} placeholder="Heading" style={inputStyle} />
            <input value={cms.results.subtitle} onChange={(e) => setCms({ ...cms, results: { ...cms.results, subtitle: e.target.value } })} placeholder="Subtitle" style={inputStyle} />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold" style={{ color: t.textPrimary }}>
              Student Result Cards ({cms.results.cards.length})
            </span>
            <button
              type="button"
              onClick={() =>
                setCms({
                  ...cms,
                  results: {
                    ...cms.results,
                    cards: [
                      ...cms.results.cards,
                      {
                        id: `ranker-${Date.now()}`,
                        name: "New Topper",
                        exam: "JEE",
                        detail: "AIR 10",
                        score: "99.9 %ile",
                        description: "Student success story...",
                        img: "photo-1494790108377-be9c29b29330",
                        youtubeUrl: "",
                      },
                    ],
                  },
                })
              }
              className="px-3 py-1 rounded text-xs font-bold flex items-center gap-1 cursor-pointer"
              style={{ background: GOLD, color: NAVY }}
            >
              <Plus size={12} /> Add Result Card
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {cms.results.cards.map((card, i) => (
              <div key={card.id || i} className="p-3 rounded space-y-2.5" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold" style={{ color: GOLD }}>Card #{i + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setCms({
                        ...cms,
                        results: { ...cms.results, cards: cms.results.cards.filter((_, idx) => idx !== i) },
                      })
                    }
                    className="text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    style={{ color: LIVE_RED }}
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <img src={resolveResultImage(card.img, apiBase)} alt={card.name} className="w-16 h-14 object-cover rounded shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex gap-1.5">
                      <input
                        value={card.img}
                        onChange={(e) => {
                          const cards = [...cms.results.cards];
                          cards[i] = { ...card, img: e.target.value };
                          setCms({ ...cms, results: { ...cms.results, cards } });
                        }}
                        placeholder="Image URL or Unsplash ID"
                        style={inputStyle}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          triggerImageUpload(`result-img-${i}`, (url) => {
                            const cards = [...cms.results.cards];
                            cards[i] = { ...card, img: url };
                            setCms((prev) => ({ ...prev, results: { ...prev.results, cards } }));
                          })
                        }
                        className="px-2.5 py-1 rounded text-[11px] font-bold shrink-0 cursor-pointer"
                        style={{ background: NAVY, color: "#fff" }}
                      >
                        {uploadingKey === `result-img-${i}` ? "..." : "Upload"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={card.name}
                    onChange={(e) => {
                      const cards = [...cms.results.cards];
                      cards[i] = { ...card, name: e.target.value };
                      setCms({ ...cms, results: { ...cms.results, cards } });
                    }}
                    placeholder="Student Name"
                    style={inputStyle}
                  />
                  <input
                    value={card.exam}
                    onChange={(e) => {
                      const cards = [...cms.results.cards];
                      cards[i] = { ...card, exam: e.target.value };
                      setCms({ ...cms, results: { ...cms.results, cards } });
                    }}
                    placeholder="Exam (JEE/NEET/CUET/GATE)"
                    style={inputStyle}
                  />
                  <input
                    value={card.detail}
                    onChange={(e) => {
                      const cards = [...cms.results.cards];
                      cards[i] = { ...card, detail: e.target.value };
                      setCms({ ...cms, results: { ...cms.results, cards } });
                    }}
                    placeholder="Rank (AIR 47)"
                    style={inputStyle}
                  />
                  <input
                    value={card.score}
                    onChange={(e) => {
                      const cards = [...cms.results.cards];
                      cards[i] = { ...card, score: e.target.value };
                      setCms({ ...cms, results: { ...cms.results, cards } });
                    }}
                    placeholder="Score (99.8 %ile)"
                    style={inputStyle}
                  />
                </div>

                <textarea
                  rows={2}
                  value={card.description}
                  onChange={(e) => {
                    const cards = [...cms.results.cards];
                    cards[i] = { ...card, description: e.target.value };
                    setCms({ ...cms, results: { ...cms.results, cards } });
                  }}
                  placeholder="Card description..."
                  style={inputStyle}
                />

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold" style={{ color: t.textSecondary }}>
                    <span className="flex items-center gap-1"><Youtube size={12} color="#DC2626" /> YouTube Link</span>
                    {card.youtubeUrl && (
                      <a href={card.youtubeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1" style={{ color: GOLD }}>
                        <ExternalLink size={10} /> Test
                      </a>
                    )}
                  </div>
                  <input
                    value={card.youtubeUrl}
                    onChange={(e) => {
                      const cards = [...cms.results.cards];
                      cards[i] = { ...card, youtubeUrl: e.target.value };
                      setCms({ ...cms, results: { ...cms.results, cards } });
                    }}
                    placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                    style={inputStyle}
                  />
                  {card.youtubeUrl.trim() && (
                    <div className="text-[10px]" style={{ color: extractYouTubeId(card.youtubeUrl) ? "#15803D" : GOLD }}>
                      {extractYouTubeId(card.youtubeUrl) ? "✓ Plays inside homepage YouTube modal" : "Opens link in new tab"}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ============================================================
          TAB 5: PROGRAMS & FEATURES
      ============================================================ */}
      {tab === "programs" && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <SectionVisToggle
              label="Exam Programs Section"
              visible={cms.programs.visible}
              onToggle={() => setCms({ ...cms, programs: { ...cms.programs, visible: !cms.programs.visible } })}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: t.textPrimary }}>Programs ({cms.programs.items.length})</span>
              <button
                type="button"
                onClick={() =>
                  setCms({
                    ...cms,
                    programs: {
                      ...cms.programs,
                      items: [
                        ...cms.programs.items,
                        { id: `prog-${Date.now()}`, name: "New Track", tag: "Exam", students: "500+", color: "#1D4ED8", bg: "#EFF6FF", duration: "1 Year", desc: "Program overview...", linkUrl: "" },
                      ],
                    },
                  })
                }
                className="px-3 py-1 rounded text-xs font-bold cursor-pointer"
                style={{ background: GOLD, color: NAVY }}
              >
                + Add Program
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cms.programs.items.map((p, i) => (
                <div key={p.id || i} className="p-3 rounded space-y-2" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold" style={{ color: GOLD }}>{p.name}</span>
                    <button
                      type="button"
                      onClick={() => setCms({ ...cms, programs: { ...cms.programs, items: cms.programs.items.filter((_, idx) => idx !== i) } })}
                      className="text-[11px] font-bold cursor-pointer"
                      style={{ color: LIVE_RED }}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={p.name} onChange={(e) => { const items = [...cms.programs.items]; items[i] = { ...p, name: e.target.value }; setCms({ ...cms, programs: { ...cms.programs, items } }); }} placeholder="Program Name" style={inputStyle} />
                    <input value={p.tag} onChange={(e) => { const items = [...cms.programs.items]; items[i] = { ...p, tag: e.target.value }; setCms({ ...cms, programs: { ...cms.programs, items } }); }} placeholder="Tag" style={inputStyle} />
                    <input value={p.students} onChange={(e) => { const items = [...cms.programs.items]; items[i] = { ...p, students: e.target.value }; setCms({ ...cms, programs: { ...cms.programs, items } }); }} placeholder="Students" style={inputStyle} />
                    <input value={p.duration} onChange={(e) => { const items = [...cms.programs.items]; items[i] = { ...p, duration: e.target.value }; setCms({ ...cms, programs: { ...cms.programs, items } }); }} placeholder="Duration" style={inputStyle} />
                  </div>
                  <textarea rows={2} value={p.desc} onChange={(e) => { const items = [...cms.programs.items]; items[i] = { ...p, desc: e.target.value }; setCms({ ...cms, programs: { ...cms.programs, items } }); }} style={inputStyle} />
                  <input value={p.linkUrl || ""} onChange={(e) => { const items = [...cms.programs.items]; items[i] = { ...p, linkUrl: e.target.value }; setCms({ ...cms, programs: { ...cms.programs, items } }); }} placeholder="Custom Enroll Link URL (optional)" style={inputStyle} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 space-y-3">
            <SectionVisToggle
              label="Why Us / Features Section"
              visible={cms.features.visible}
              onToggle={() => setCms({ ...cms, features: { ...cms.features, visible: !cms.features.visible } })}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: t.textPrimary }}>Feature Cards ({cms.features.items.length})</span>
              <button
                type="button"
                onClick={() =>
                  setCms({
                    ...cms,
                    features: {
                      ...cms.features,
                      items: [...cms.features.items, { id: `feat-${Date.now()}`, icon: "Sparkles", title: "New Feature", desc: "Description..." }],
                    },
                  })
                }
                className="px-3 py-1 rounded text-xs font-bold cursor-pointer"
                style={{ background: GOLD, color: NAVY }}
              >
                + Add Feature
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cms.features.items.map((f, i) => (
                <div key={f.id || i} className="p-3 rounded space-y-2" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold" style={{ color: GOLD }}>Feature #{i + 1}</span>
                    <button type="button" onClick={() => setCms({ ...cms, features: { ...cms.features, items: cms.features.items.filter((_, idx) => idx !== i) } })} className="text-[11px] font-bold cursor-pointer" style={{ color: LIVE_RED }}>Remove</button>
                  </div>
                  <input value={f.title} onChange={(e) => { const items = [...cms.features.items]; items[i] = { ...f, title: e.target.value }; setCms({ ...cms, features: { ...cms.features, items } }); }} style={inputStyle} />
                  <textarea rows={2} value={f.desc} onChange={(e) => { const items = [...cms.features.items]; items[i] = { ...f, desc: e.target.value }; setCms({ ...cms, features: { ...cms.features, items } }); }} style={inputStyle} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============================================================
          TAB 6: ABOUT, TESTIMONIALS & FAQ
      ============================================================ */}
      {tab === "about" && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <SectionVisToggle
              label="About Section"
              visible={cms.about.visible}
              onToggle={() => setCms({ ...cms, about: { ...cms.about, visible: !cms.about.visible } })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input value={cms.about.heading} onChange={(e) => setCms({ ...cms, about: { ...cms.about, heading: e.target.value } })} placeholder="Heading" style={inputStyle} />
              <input value={cms.about.subtitle} onChange={(e) => setCms({ ...cms, about: { ...cms.about, subtitle: e.target.value } })} placeholder="Subtitle" style={inputStyle} />
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-bold" style={{ color: t.textPrimary }}>Leadership Team ({cms.about.team.length})</span>
              <button
                type="button"
                onClick={() => setCms({ ...cms, about: { ...cms.about, team: [...cms.about.team, { id: `team-${Date.now()}`, name: "New Leader", role: "Faculty Lead", tag: "IIT Alumni", img: "photo-1573496359142-b8d87734a5a2", linkedinUrl: "#" }] } })}
                className="text-xs font-bold cursor-pointer"
                style={{ color: GOLD }}
              >
                + Add Team Member
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cms.about.team.map((m, i) => (
                <div key={m.id || i} className="p-3 rounded space-y-2" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold" style={{ color: GOLD }}>{m.name}</span>
                    <button type="button" onClick={() => setCms({ ...cms, about: { ...cms.about, team: cms.about.team.filter((_, idx) => idx !== i) } })} className="text-[11px] font-bold cursor-pointer" style={{ color: LIVE_RED }}>Remove</button>
                  </div>
                  <div className="flex gap-2 items-center">
                    <img src={resolveResultImage(m.img, apiBase)} alt={m.name} className="w-10 h-10 object-cover rounded shrink-0" />
                    <input value={m.img} onChange={(e) => { const team = [...cms.about.team]; team[i] = { ...m, img: e.target.value }; setCms({ ...cms, about: { ...cms.about, team } }); }} placeholder="Image URL" style={inputStyle} />
                    <button type="button" onClick={() => triggerImageUpload(`team-img-${i}`, (url) => { const team = [...cms.about.team]; team[i] = { ...m, img: url }; setCms((prev) => ({ ...prev, about: { ...prev.about, team } })); })} className="px-2 py-1 rounded text-[11px] font-bold cursor-pointer shrink-0" style={{ background: NAVY, color: "#fff" }}>Upload</button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={m.name} onChange={(e) => { const team = [...cms.about.team]; team[i] = { ...m, name: e.target.value }; setCms({ ...cms, about: { ...cms.about, team } }); }} style={inputStyle} />
                    <input value={m.role} onChange={(e) => { const team = [...cms.about.team]; team[i] = { ...m, role: e.target.value }; setCms({ ...cms, about: { ...cms.about, team } }); }} style={inputStyle} />
                    <input value={m.tag} onChange={(e) => { const team = [...cms.about.team]; team[i] = { ...m, tag: e.target.value }; setCms({ ...cms, about: { ...cms.about, team } }); }} style={inputStyle} />
                    <input value={m.linkedinUrl || ""} onChange={(e) => { const team = [...cms.about.team]; team[i] = { ...m, linkedinUrl: e.target.value }; setCms({ ...cms, about: { ...cms.about, team } }); }} placeholder="LinkedIn URL" style={inputStyle} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 space-y-3">
            <SectionVisToggle
              label="Stories / Testimonials Section"
              visible={cms.testimonials.visible}
              onToggle={() => setCms({ ...cms, testimonials: { ...cms.testimonials, visible: !cms.testimonials.visible } })}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: t.textPrimary }}>Testimonials ({cms.testimonials.items.length})</span>
              <button
                type="button"
                onClick={() => setCms({ ...cms, testimonials: { ...cms.testimonials, items: [...cms.testimonials.items, { id: `testi-${Date.now()}`, name: "New Student", result: "AIR 100", img: "photo-1599566150163-29194dcaad36", quote: "Amazing faculty!" }] } })}
                className="text-xs font-bold cursor-pointer"
                style={{ color: GOLD }}
              >
                + Add Story
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cms.testimonials.items.map((item, i) => (
                <div key={item.id || i} className="p-3 rounded space-y-2" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold" style={{ color: GOLD }}>{item.name}</span>
                    <button type="button" onClick={() => setCms({ ...cms, testimonials: { ...cms.testimonials, items: cms.testimonials.items.filter((_, idx) => idx !== i) } })} className="text-[11px] font-bold cursor-pointer" style={{ color: LIVE_RED }}>Remove</button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={item.name} onChange={(e) => { const items = [...cms.testimonials.items]; items[i] = { ...item, name: e.target.value }; setCms({ ...cms, testimonials: { ...cms.testimonials, items } }); }} style={inputStyle} />
                    <input value={item.result} onChange={(e) => { const items = [...cms.testimonials.items]; items[i] = { ...item, result: e.target.value }; setCms({ ...cms, testimonials: { ...cms.testimonials, items } }); }} style={inputStyle} />
                  </div>
                  <textarea rows={2} value={item.quote} onChange={(e) => { const items = [...cms.testimonials.items]; items[i] = { ...item, quote: e.target.value }; setCms({ ...cms, testimonials: { ...cms.testimonials, items } }); }} style={inputStyle} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 space-y-3">
            <SectionVisToggle
              label="FAQ Section"
              visible={cms.faq.visible}
              onToggle={() => setCms({ ...cms, faq: { ...cms.faq, visible: !cms.faq.visible } })}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: t.textPrimary }}>FAQs ({cms.faq.items.length})</span>
              <button
                type="button"
                onClick={() => setCms({ ...cms, faq: { ...cms.faq, items: [...cms.faq.items, { id: `faq-${Date.now()}`, q: "New Question?", a: "Answer..." }] } })}
                className="text-xs font-bold cursor-pointer"
                style={{ color: GOLD }}
              >
                + Add FAQ
              </button>
            </div>
            <div className="space-y-2">
              {cms.faq.items.map((f, i) => (
                <div key={f.id || i} className="p-3 rounded space-y-2" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
                  <div className="flex gap-2">
                    <input value={f.q} onChange={(e) => { const items = [...cms.faq.items]; items[i] = { ...f, q: e.target.value }; setCms({ ...cms, faq: { ...cms.faq, items } }); }} style={inputStyle} />
                    <button type="button" onClick={() => setCms({ ...cms, faq: { ...cms.faq, items: cms.faq.items.filter((_, idx) => idx !== i) } })} className="p-1.5 cursor-pointer" style={{ color: LIVE_RED }}><Trash2 size={13} /></button>
                  </div>
                  <textarea rows={2} value={f.a} onChange={(e) => { const items = [...cms.faq.items]; items[i] = { ...f, a: e.target.value }; setCms({ ...cms, faq: { ...cms.faq, items } }); }} style={inputStyle} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============================================================
          TAB 7: PRICING, CTA & FOOTER
      ============================================================ */}
      {tab === "footer" && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <SectionVisToggle
              label="Pricing Section"
              visible={cms.pricing.visible}
              onToggle={() => setCms({ ...cms, pricing: { ...cms.pricing, visible: !cms.pricing.visible } })}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {cms.pricing.plans.map((plan, i) => (
                <div key={plan.id || i} className="p-3 rounded space-y-2" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
                  <input value={plan.name} onChange={(e) => { const plans = [...cms.pricing.plans]; plans[i] = { ...plan, name: e.target.value }; setCms({ ...cms, pricing: { ...cms.pricing, plans } }); }} style={inputStyle} />
                  <input value={plan.tagline} onChange={(e) => { const plans = [...cms.pricing.plans]; plans[i] = { ...plan, tagline: e.target.value }; setCms({ ...cms, pricing: { ...cms.pricing, plans } }); }} style={inputStyle} />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" value={plan.monthly} onChange={(e) => { const plans = [...cms.pricing.plans]; plans[i] = { ...plan, monthly: Number(e.target.value) || 0 }; setCms({ ...cms, pricing: { ...cms.pricing, plans } }); }} placeholder="Monthly ₹" style={inputStyle} />
                    <input type="number" value={plan.yearly} onChange={(e) => { const plans = [...cms.pricing.plans]; plans[i] = { ...plan, yearly: Number(e.target.value) || 0 }; setCms({ ...cms, pricing: { ...cms.pricing, plans } }); }} placeholder="Yearly ₹" style={inputStyle} />
                  </div>
                  <textarea
                    rows={3}
                    value={plan.features.join("\n")}
                    onChange={(e) => { const plans = [...cms.pricing.plans]; plans[i] = { ...plan, features: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) }; setCms({ ...cms, pricing: { ...cms.pricing, plans } }); }}
                    placeholder="One feature per line"
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 space-y-3">
            <SectionVisToggle
              label="Bottom CTA Banner"
              visible={cms.ctaBanner.visible}
              onToggle={() => setCms({ ...cms, ctaBanner: { ...cms.ctaBanner, visible: !cms.ctaBanner.visible } })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input value={cms.ctaBanner.badge} onChange={(e) => setCms({ ...cms, ctaBanner: { ...cms.ctaBanner, badge: e.target.value } })} style={inputStyle} />
              <input value={cms.ctaBanner.buttonLabel} onChange={(e) => setCms({ ...cms, ctaBanner: { ...cms.ctaBanner, buttonLabel: e.target.value } })} style={inputStyle} />
              <input value={cms.ctaBanner.heading} onChange={(e) => setCms({ ...cms, ctaBanner: { ...cms.ctaBanner, heading: e.target.value } })} style={inputStyle} />
              <input value={cms.ctaBanner.subtitle} onChange={(e) => setCms({ ...cms, ctaBanner: { ...cms.ctaBanner, subtitle: e.target.value } })} style={inputStyle} />
            </div>
          </Card>

          <Card className="p-4 space-y-3">
            <SectionVisToggle
              label="Footer"
              visible={cms.footer.visible}
              onToggle={() => setCms({ ...cms, footer: { ...cms.footer, visible: !cms.footer.visible } })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input value={cms.footer.email} onChange={(e) => setCms({ ...cms, footer: { ...cms.footer, email: e.target.value } })} placeholder="Email" style={inputStyle} />
              <input value={cms.footer.phone} onChange={(e) => setCms({ ...cms, footer: { ...cms.footer, phone: e.target.value } })} placeholder="Phone" style={inputStyle} />
              <input value={cms.footer.address} onChange={(e) => setCms({ ...cms, footer: { ...cms.footer, address: e.target.value } })} placeholder="Address" style={inputStyle} />
            </div>
            <textarea rows={2} value={cms.footer.description} onChange={(e) => setCms({ ...cms, footer: { ...cms.footer, description: e.target.value } })} style={inputStyle} />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
              {cms.footer.socials.map((soc, i) => (
                <div key={soc.platform} className="space-y-1">
                  <label className="text-[11px] font-bold" style={{ color: t.textSecondary }}>{soc.platform} URL</label>
                  <input
                    value={soc.href}
                    onChange={(e) => {
                      const socials = [...cms.footer.socials];
                      socials[i] = { ...soc, href: e.target.value };
                      setCms({ ...cms, footer: { ...cms.footer, socials } });
                    }}
                    placeholder="https://..."
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
            <input value={cms.footer.copyright} onChange={(e) => setCms({ ...cms, footer: { ...cms.footer, copyright: e.target.value } })} placeholder="Copyright" style={inputStyle} />
          </Card>
        </div>
      )}
    </div>
  );
}
