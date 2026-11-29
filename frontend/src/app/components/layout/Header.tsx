import { useState, useRef, useEffect } from "react";
import { Menu, Search, Bell, Moon, Sun, LogOut, Check } from "lucide-react";
import { useTheme, GOLD, NAVY, LIVE_RED } from "../../lib/theme";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../lib/toast";
import { api } from "../../lib/api";
import { useSocket } from "../../lib/socket";
import { formatDistanceToNow } from "date-fns";

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { t, isDark, toggleDark } = useTheme();
  const { user, logout } = useAuth();
  const notify = useToast();
  const initials = user?.name.split(" ").map(w => w[0]).slice(0, 2).join("") ?? "?";
  const { socket } = useSocket();

  const [search, setSearch] = useState("");
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifs, setNotifs] = useState<any[]>([]);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (popRef.current && !popRef.current.contains(e.target as Node)) setShowNotifs(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    if (!user) return;
    api.get("/api/messages").then(res => setNotifs(res.data)).catch(console.error);
  }, [user]);

  useEffect(() => {
    if (!socket || !user) return;
    const handler = (data: any) => {
      if (data.type === "created" && data.item.toEmail === user.email) {
        setNotifs(prev => [data.item, ...prev]);
        notify(`New message from ${data.item.from}: ${data.item.subject}`);
      }
    };
    socket.on("messages:changed", handler);
    return () => { socket.off("messages:changed", handler); };
  }, [socket, user, notify]);

  const unread = notifs.filter(n => n.unread).length;

  async function markAsRead(n: any) {
    if (!n.unread) return;
    try {
      await api.put(`/api/messages/${n._id}/read`);
      setNotifs(prev => prev.map(x => x._id === n._id ? { ...x, unread: false } : x));
    } catch (e) {
      console.error("Failed to mark as read", e);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) {
      notify(`Searching for "${search.trim()}"…`);
      setSearch("");
    }
  }

  return (
    <header className="w-full h-[64px] flex items-center px-4 gap-3.5 sticky top-0 z-40" style={{ background: t.bgHeader, borderBottom: `1px solid ${t.border}` }}>
      <button className="lg:hidden p-1.5 rounded" onClick={onMenuClick}><Menu size={20} style={{ color: t.textPrimary }} /></button>
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-9 h-9 rounded flex items-center justify-center font-black text-white text-sm" style={{ background: GOLD, fontFamily: "'Barlow Condensed', sans-serif" }}>GCW</div>
        <div className="hidden sm:block">
          <div className="font-black leading-none text-[15px]" style={{ color: t.textPrimary, fontFamily: "'Barlow Condensed', sans-serif" }}>GenZ Career Wing</div>
          <div className="text-[9px] uppercase tracking-widest" style={{ color: GOLD }}>
            {user?.role === "faculty" ? "Faculty Portal" : user?.role === "admin" ? "Admin Portal" : "Student Portal"}
          </div>
        </div>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <form onSubmit={handleSearch} className="hidden sm:flex items-center gap-1.5 rounded-sm px-2.5 py-1.5" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
          <Search size={12} style={{ color: t.textMuted }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search…"
            className="bg-transparent outline-none text-[12px] w-20 focus:w-32 transition-all"
            style={{ color: t.textPrimary }}
          />
        </form>
        <div className="relative" ref={popRef}>
          <button
            className="relative p-1.5 rounded-sm cursor-pointer"
            style={{ background: t.bgInput, border: `1px solid ${t.border}` }}
            onClick={() => setShowNotifs(s => !s)}
          >
            <Bell size={15} style={{ color: t.textPrimary }} />
            {unread > 0 && (
              <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full text-[8px] font-bold text-white flex items-center justify-center" style={{ background: LIVE_RED }}>{unread}</span>
            )}
          </button>
          {showNotifs && (
            <div className="absolute right-0 mt-2 w-72 rounded-sm shadow-xl overflow-hidden z-50 max-h-96 overflow-y-auto" style={{ background: t.bgCard, border: `1px solid ${t.border}` }}>
              <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wide border-b flex items-center justify-between sticky top-0 z-10" style={{ color: t.textMuted, borderColor: t.divider, background: t.bgCard }}>
                Notifications
                <Check size={12} className="cursor-pointer hover:text-white" onClick={() => notify("Mark all functionality pending API")} />
              </div>
              {notifs.length === 0 ? (
                <div className="px-3 py-4 text-center text-[12px]" style={{ color: t.textMuted }}>No notifications.</div>
              ) : notifs.map((n) => (
                <div key={n._id} className="px-3 py-2.5 border-b last:border-0 cursor-pointer hover:opacity-80 flex gap-2" style={{ borderColor: t.divider, background: n.unread ? 'rgba(232,163,61,0.05)' : 'transparent' }} onClick={() => { markAsRead(n); notify(`View: ${n.subject}`); }}>
                  {n.unread && <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: GOLD }} />}
                  <div>
                    <div className="text-[12px] font-semibold" style={{ color: t.textPrimary }}>{n.subject}</div>
                    <div className="text-[11px]" style={{ color: t.textSecondary }}>From: {n.from}</div>
                    <div className="text-[10px] mt-0.5" style={{ color: t.textMuted }}>{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <button onClick={toggleDark} className="p-1.5 rounded-sm cursor-pointer" style={{ background: t.bgInput, border: `1px solid ${t.border}` }}>
          {isDark ? <Sun size={15} color={GOLD} /> : <Moon size={15} style={{ color: t.textPrimary }} />}
        </button>
        <div className="flex items-center gap-2 pl-2 border-l" style={{ borderColor: t.border }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center font-black text-xs text-white" style={{ background: NAVY, fontFamily: "'Barlow Condensed', sans-serif" }}>{initials}</div>
          <div className="hidden md:block">
            <div className="text-[12px] font-bold leading-tight" style={{ color: t.textPrimary }}>{user?.name}</div>
            <div className="text-[10px] leading-tight" style={{ color: t.textMuted }}>{user?.uid} · {user?.batch ?? user?.subject ?? user?.role}</div>
          </div>
          <button onClick={logout} aria-label="Log out" className="ml-1 p-1.5 rounded hover:bg-red-50 transition-colors cursor-pointer"><LogOut size={19} color={LIVE_RED} /></button>
        </div>
      </div>
    </header>
  );
}
