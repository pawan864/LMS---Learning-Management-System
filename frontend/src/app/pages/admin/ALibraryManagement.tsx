import { Library, Plus, BookOpen, Users, AlertCircle } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Book { _id: string; title: string; category: string; copies: number; issued: number; }

export function ALibraryManagement() {
  const { t } = useTheme();
  const { data: books, loading, reload } = useLiveCollection<Book>("/api/library", "books:changed");

  async function addTitle() {
    const title = window.prompt("Book title?");
    if (!title) return;
    const category = window.prompt("Category?") || "";
    const copies = Number(window.prompt("Number of copies?") || "1");
    try {
      await api.post("/api/library", { title, category, copies, issued: 0 });
      reload();
    } catch (err) { alert(getErrorMessage(err, "Failed to add title.")); }
  }

  async function issue(book: Book) {
    if (book.issued >= book.copies) { alert("All copies are already issued."); return; }
    try { await api.put(`/api/library/${book._id}`, { issued: book.issued + 1 }); reload(); }
    catch (err) { alert(getErrorMessage(err, "Failed to issue book.")); }
  }

  const totalCopies = books.reduce((s, b) => s + b.copies, 0);
  const totalIssued = books.reduce((s, b) => s + b.issued, 0);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={Library} label="Total Titles" value={String(books.length)} color="#7C3AED" bg="#FAF5FF" />
        <StatCard icon={BookOpen} label="Copies in Circulation" value={String(totalCopies)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={Users} label="Copies Issued" value={String(totalIssued)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={AlertCircle} label="Fully Issued Titles" value={String(books.filter(b => b.issued >= b.copies).length)} color={LIVE_RED} bg="#FEF2F2" />
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>LIBRARY MANAGEMENT</h2>
        <ActionBtn gold small onClick={addTitle}><Plus size={11} /> Add Title</ActionBtn>
      </div>

      <Card>
        <SectionHead title="Catalog" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : books.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>No titles in the catalog yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Title", "Category", "Copies", "Issued", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {books.map((b) => {
                  const available = b.issued < b.copies;
                  return (
                    <tr key={b._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5 font-medium" style={{ color: t.textPrimary }}>{b.title}</td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{b.category}</td>
                      <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textMuted }}>{b.copies}</td>
                      <td className="px-4 py-2.5" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textPrimary }}>{b.issued}</td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: available ? "#15803D" : LIVE_RED, background: available ? "#F0FDF4" : "#FEF2F2" }}>{available ? "Available" : "All Issued"}</span></td>
                      <td className="px-4 py-2.5"><div className="flex gap-1.5"><ActionBtn small onClick={() => issue(b)}>Issue</ActionBtn><ActionBtn small>Edit</ActionBtn></div></td>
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