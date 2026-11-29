import { useState } from "react";
import { Search, Plus, IdCard, Users, UserCheck, UserX, Ban, X } from "lucide-react";
import { Card, SectionHead, StatCard, ActionBtn } from "../../components/shared";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useLiveCollection } from "../../lib/useLiveCollection";
import { api, getErrorMessage } from "../../lib/api";

interface Student {
  _id: string; name: string; uid?: string; batch?: string; guardian?: string;
  contact?: string; email?: string; admission?: string; status?: "Active" | "Inactive"; createdAt: string;
  blockType?: "None" | "Dashboard" | "Attendance"; blockReason?: string; blockUntil?: string;
}

function Modal({ title, children, onClose }: { title: string, children: React.ReactNode, onClose: () => void }) {
  const { t } = useTheme();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="w-full max-w-sm rounded-md shadow-xl overflow-hidden" style={{ background: t.bgCard, border: `1px solid ${t.borderStrong}` }}>
        <div className="px-4 py-3 border-b flex justify-between items-center" style={{ borderColor: t.divider }}>
          <h3 className="font-bold text-sm" style={{ color: t.textPrimary }}>{title}</h3>
          <button onClick={onClose} style={{ color: t.textMuted }}><X size={16} /></button>
        </div>
        <div className="p-4 space-y-3">
          {children}
        </div>
      </div>
    </div>
  );
}

export function AStudentManagement() {
  const { t } = useTheme();
  const [query, setQuery] = useState("");
  const { data: students, loading, reload } = useLiveCollection<Student>("/api/students", "students:changed");

  // Modal States
  const [addOpen, setAddOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState<Student | null>(null);
  const [editOpen, setEditOpen] = useState<Student | null>(null);

  // Form states
  const [formData, setFormData] = useState({ name: "", batch: "", guardian: "", contact: "", status: "Active" });
  const [blockData, setBlockData] = useState({ type: "Dashboard", days: 7, reason: "" });

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name) return alert("Name is required");
    try {
      await api.post("/api/students", formData);
      setAddOpen(false);
      reload();
    } catch (err) { alert(getErrorMessage(err, "Failed to add student.")); }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editOpen || !formData.name) return;
    try {
      await api.put(`/api/students/${editOpen._id}`, formData);
      setEditOpen(null);
      reload();
    } catch (err) { alert(getErrorMessage(err, "Failed to update.")); }
  }

  async function handleBlock(e: React.FormEvent) {
    e.preventDefault();
    if (!blockOpen) return;
    const blockUntil = new Date();
    blockUntil.setDate(blockUntil.getDate() + blockData.days);
    try {
      await api.put(`/api/students/${blockOpen._id}`, { 
        blockType: blockData.type, 
        blockReason: blockData.reason, 
        blockUntil: blockUntil.toISOString() 
      });
      setBlockOpen(null);
      reload();
    } catch (err) { alert(getErrorMessage(err, "Failed to block student.")); }
  }

  async function unblockStudent(id: string) {
    if (!window.confirm("Unblock this student?")) return;
    try {
      await api.put(`/api/students/${id}`, { blockType: "None", blockReason: "", blockUntil: null });
      reload();
    } catch (err) { alert(getErrorMessage(err, "Failed to unblock.")); }
  }

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(query.toLowerCase()) || (s.uid || "").toLowerCase().includes(query.toLowerCase())
  );
  const active = students.filter(s => s.status !== "Inactive").length;
  const inactive = students.filter(s => s.status === "Inactive").length;

  const inputStyle = { background: t.bgInput, border: `1px solid ${t.border}`, color: t.textPrimary, outline: "none", width: "100%", padding: "6px 10px", fontSize: 12, borderRadius: 3 };

  return (
    <div className="space-y-3">
      {/* ADD MODAL */}
      {addOpen && (
        <Modal title="Add Student" onClose={() => setAddOpen(false)}>
          <form onSubmit={handleAdd} className="space-y-3">
            <div><label className="text-[11px] font-bold block mb-1" style={{color:t.textSecondary}}>Name</label><input autoFocus value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} style={inputStyle}/></div>
            <div><label className="text-[11px] font-bold block mb-1" style={{color:t.textSecondary}}>Batch</label><input value={formData.batch} onChange={e=>setFormData({...formData, batch: e.target.value})} style={inputStyle}/></div>
            <div><label className="text-[11px] font-bold block mb-1" style={{color:t.textSecondary}}>Guardian Name</label><input value={formData.guardian} onChange={e=>setFormData({...formData, guardian: e.target.value})} style={inputStyle}/></div>
            <div><label className="text-[11px] font-bold block mb-1" style={{color:t.textSecondary}}>Contact Number</label><input value={formData.contact} onChange={e=>setFormData({...formData, contact: e.target.value})} style={inputStyle}/></div>
            <div className="pt-2"><ActionBtn gold>Create Student</ActionBtn></div>
          </form>
        </Modal>
      )}

      {/* EDIT MODAL */}
      {editOpen && (
        <Modal title={`Edit: ${editOpen.name}`} onClose={() => setEditOpen(null)}>
          <form onSubmit={handleEdit} className="space-y-3">
            <div><label className="text-[11px] font-bold block mb-1" style={{color:t.textSecondary}}>Name</label><input autoFocus value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} style={inputStyle}/></div>
            <div><label className="text-[11px] font-bold block mb-1" style={{color:t.textSecondary}}>Batch</label><input value={formData.batch} onChange={e=>setFormData({...formData, batch: e.target.value})} style={inputStyle}/></div>
            <div><label className="text-[11px] font-bold block mb-1" style={{color:t.textSecondary}}>Contact Number</label><input value={formData.contact} onChange={e=>setFormData({...formData, contact: e.target.value})} style={inputStyle}/></div>
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{color:t.textSecondary}}>Status</label>
              <select value={formData.status} onChange={e=>setFormData({...formData, status: e.target.value})} style={inputStyle}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="pt-2"><ActionBtn gold>Save Changes</ActionBtn></div>
          </form>
        </Modal>
      )}

      {/* BLOCK MODAL */}
      {blockOpen && (
        <Modal title={`Block: ${blockOpen.name}`} onClose={() => setBlockOpen(null)}>
          <form onSubmit={handleBlock} className="space-y-3">
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{color:t.textSecondary}}>Block Type</label>
              <select value={blockData.type} onChange={e=>setBlockData({...blockData, type: e.target.value})} style={inputStyle}>
                <option value="Dashboard">Entire Dashboard (Lock Screen)</option>
                <option value="Attendance">Attendance Submission Only</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{color:t.textSecondary}}>Duration (Days)</label>
              <input type="number" min="1" value={blockData.days} onChange={e=>setBlockData({...blockData, days: parseInt(e.target.value)||1})} style={inputStyle}/>
            </div>
            <div>
              <label className="text-[11px] font-bold block mb-1" style={{color:t.textSecondary}}>Reason (Visible to Student)</label>
              <input value={blockData.reason} onChange={e=>setBlockData({...blockData, reason: e.target.value})} style={inputStyle} placeholder="e.g. Fee pending..." />
            </div>
            <div className="pt-2">
              <button type="submit" className="w-full py-2 text-xs font-bold rounded text-white" style={{background: LIVE_RED}}>Confirm Block</button>
            </div>
          </form>
        </Modal>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatCard icon={Users} label="Total Students" value={String(students.length)} color="#1D4ED8" bg="#EFF6FF" />
        <StatCard icon={UserCheck} label="Active" value={String(active)} color="#15803D" bg="#F0FDF4" />
        <StatCard icon={UserX} label="Inactive" value={String(inactive)} color={LIVE_RED} bg="#FEF2F2" />
        <StatCard icon={IdCard} label="Total Records" value={String(students.length)} color={GOLD} bg={`${GOLD}18`} />
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="font-black text-xl" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>STUDENT MANAGEMENT</h2>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-sm px-2.5 py-1.5" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
            <Search size={12} style={{ color: t.textMuted }} />
            <input placeholder="Search name or UID…" value={query} onChange={e => setQuery(e.target.value)} className="bg-transparent outline-none text-[12px] w-40" style={{ color: t.textPrimary }} />
          </div>
          <ActionBtn gold small onClick={() => { setFormData({name:"",batch:"",guardian:"",contact:"",status:"Active"}); setAddOpen(true); }}><Plus size={11} /> Add Student</ActionBtn>
        </div>
      </div>

      <Card>
        <SectionHead title="All Students" />
        {loading ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="p-6 text-center text-[12px]" style={{ color: t.textMuted }}>{students.length === 0 ? "No students yet." : "No students match your search."}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead><tr style={{ background: t.bgInput, borderBottom: `1px solid ${t.border}` }}>
                {["Name / UID", "Batch", "Guardian", "Contact Info", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 font-bold uppercase text-[10px] tracking-wider" style={{ color: t.textMuted }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {filtered.map((s) => {
                  const isBlocked = s.blockType && s.blockType !== "None" && s.blockUntil && new Date(s.blockUntil) > new Date();
                  return (
                    <tr key={s._id} className="border-b" style={{ borderColor: t.divider }}>
                      <td className="px-4 py-2.5">
                        <div className="font-semibold flex items-center gap-1" style={{ color: t.textPrimary }}>
                          {s.name}
                          {isBlocked && <Ban size={10} color={LIVE_RED} />}
                        </div>
                        <div className="text-[10px]" style={{ color: t.textMuted }}>{s.uid || "—"}</div>
                      </td>
                      <td className="px-4 py-2.5"><span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ color: NAVY, background: "#EFF6FF" }}>{s.batch || "—"}</span></td>
                      <td className="px-4 py-2.5" style={{ color: t.textSecondary }}>{s.guardian || "—"}</td>
                      <td className="px-4 py-2.5">
                        <div className="text-[11px]" style={{ color: t.textPrimary }}>{s.email || "—"}</div>
                        <div className="text-[10px]" style={{ fontFamily: "'JetBrains Mono', monospace", color: t.textMuted }}>{s.contact || "No Phone"}</div>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded mr-1" style={{ color: s.status !== "Inactive" ? "#15803D" : t.textMuted, background: s.status !== "Inactive" ? "#F0FDF4" : t.bgInput }}>{s.status || "Active"}</span>
                        {isBlocked && (
                          <div className="text-[9px] mt-1" style={{ color: LIVE_RED, maxWidth: 120, lineHeight: 1.2 }}>
                            Blocked: {s.blockType} ({new Date(s.blockUntil!).toLocaleDateString()})
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex gap-1.5 flex-wrap">
                          <ActionBtn small onClick={() => { setFormData({name:s.name, batch:s.batch||"", guardian:s.guardian||"", contact:s.contact||"", status:s.status||"Active"}); setEditOpen(s); }}>Edit</ActionBtn>
                          {isBlocked ? (
                            <button onClick={() => unblockStudent(s._id)} className="px-2 py-1 rounded-sm text-[10px] font-bold" style={{ background: t.bgInput, color: t.textPrimary, border: `1px solid ${t.border}` }}>Unblock</button>
                          ) : (
                            <button onClick={() => { setBlockData({type:"Dashboard", days:7, reason:""}); setBlockOpen(s); }} className="px-2 py-1 rounded-sm text-[10px] font-bold text-white transition-opacity hover:opacity-90" style={{ background: LIVE_RED }}>Block</button>
                          )}
                        </div>
                      </td>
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