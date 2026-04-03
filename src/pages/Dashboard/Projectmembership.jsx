// src/pages/Dashboard/Projectmembership.jsx
import { useState, useEffect, useCallback } from "react";
import {
  MapPin, Phone, Mail, Globe, Users, X, Search,
  Filter, ChevronDown, Building2, BadgeCheck, Clock,
  Tag, ExternalLink, Eye, Star, Briefcase,
  FileSpreadsheet, FileText, Loader2, AlertTriangle,
  UserCircle2, Database, Calendar, HardDrive, ChevronRight,
  Layers, RefreshCw, Shield, UserCheck
} from "lucide-react";
// import axios from "axios";
import PageLayout from "../../Components/PageLayout";

const NAVY   = "#0f1f5c";
const ACCENT = "#1d4ed8";
const LIGHT  = "#f0f4ff";

// const API_BASE_URL = import.meta.env.VITE_API_URL;
import { getSampleDataPublic, getAllSamplesAdmin, getUsers } from "../../api";

/* ── Role badge styles ─────────────────────────────────────── */
const roleStyle = {
  admin: { bg: "#1e3a8a", text: "#fff",    label: "Admin"  },
  user:  { bg: "#bfdbfe", text: "#1e40af", label: "Member" },
};

const statusStyle = {
  Active:   { dot: "#22c55e", bg: "#dcfce7", text: "#15803d" },
  Inactive: { dot: "#f59e0b", bg: "#fef3c7", text: "#92400e" },
};

/* ── Avatar colour pool (cycles by index) ──────────────────── */
const AVATAR_COLORS = [
  { color: "#2563eb", bg: "#dbeafe" },
  { color: "#7c3aed", bg: "#ede9fe" },
  { color: "#059669", bg: "#d1fae5" },
  { color: "#dc2626", bg: "#fee2e2" },
  { color: "#d97706", bg: "#fef3c7" },
  { color: "#0891b2", bg: "#cffafe" },
  { color: "#65a30d", bg: "#ecfccb" },
  { color: "#9333ea", bg: "#f3e8ff" },
  { color: "#0284c7", bg: "#e0f2fe" },
  { color: "#e11d48", bg: "#ffe4e6" },
];

function getAvatar(index) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
}

function getInitials(firstName = "", lastName = "") {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "?";
}

/* ─── Member Detail Modal ───────────────────────────────────── */
function MemberModal({ member, avatarStyle, onClose }) {
  if (!member) return null;
  const initials = getInitials(member.firstName, member.lastName);
  const role     = roleStyle[member.role] ?? roleStyle.user;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(15,23,42,0.3)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff", borderRadius: 20, width: "100%", maxWidth: 480,
          boxShadow: "0 24px 60px rgba(37,99,235,0.15)",
          overflow: "hidden", maxHeight: "90vh",
          display: "flex", flexDirection: "column",
          animation: "su 0.22s ease",
        }}
      >
        <style>{`@keyframes su{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>

        {/* Header */}
        <div style={{
          background: "linear-gradient(135deg,#1e3a8a 0%,#2563eb 100%)",
          padding: "22px 24px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 14,
              background: avatarStyle.bg,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 20, fontWeight: 800, color: avatarStyle.color,
              border: "2px solid rgba(255,255,255,0.25)",
            }}>
              {initials}
            </div>
            <div>
              <h2 style={{ color: "#fff", margin: 0, fontSize: 20, fontWeight: 800, letterSpacing: -0.3 }}>
                {member.firstName} {member.lastName}
              </h2>
              <div style={{ display: "flex", gap: 7, marginTop: 6, flexWrap: "wrap" }}>
                <span style={{
                  fontSize: 11, fontWeight: 700, padding: "2px 10px", borderRadius: 20,
                  background: role.bg, color: role.text,
                }}>{role.label}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{
            width: 34, height: 34, borderRadius: "50%",
            background: "rgba(255,255,255,0.15)", border: "none",
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <X size={16} color="#fff" />
          </button>
        </div>

        {/* Body */}
        <div style={{ overflowY: "auto", padding: "20px 24px 24px" }}>

          {/* Stats row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
            {[
              { icon: Shield,    label: "Role",     value: member.role?.toUpperCase() ?? "—" },
              { icon: Calendar,  label: "Joined",   value: member.createdAt
                  ? new Date(member.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                  : "—" },
            ].map((s) => (
              <div key={s.label} style={{
                background: "#f8fafc", border: "1px solid #e2e8f0",
                borderRadius: 12, padding: "12px 14px",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
                  <s.icon size={12} color="#2563eb" />
                  <span style={{ color: "#94a3b8", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6 }}>
                    {s.label}
                  </span>
                </div>
                <div style={{ color: "#0f172a", fontWeight: 700, fontSize: 14 }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Contact */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <Mail size={14} color="#2563eb" />
              <span style={{ color: "#0f172a", fontWeight: 700, fontSize: 14 }}>Contact Information</span>
            </div>

            {/* Email row */}
            <div style={{
              display: "flex", alignItems: "flex-start", gap: 12,
              padding: "10px 0", borderBottom: "1px solid #f1f5f9",
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8, background: "#eff6ff",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <Mail size={15} color="#2563eb" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: "#94a3b8", fontSize: 10.5, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 2 }}>
                  Email
                </div>
                <a href={`mailto:${member.email}`} style={{
                  color: "#2563eb", fontSize: 13, textDecoration: "none",
                  wordBreak: "break-all", fontWeight: 500,
                }}>
                  {member.email}
                </a>
              </div>
            </div>

            {/* ID row */}
            <div style={{
              display: "flex", alignItems: "flex-start", gap: 12,
              padding: "10px 0",
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8, background: "#eff6ff",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <UserCheck size={15} color="#2563eb" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: "#94a3b8", fontSize: 10.5, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 2 }}>
                  Member ID
                </div>
                <span style={{ color: "#1e293b", fontSize: 13, fontWeight: 500 }}>#{member.id}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Data Preview Modal ─────────────────────────────────────── */
function DataPreviewModal({ sample, onClose }) {
  const [loading, setLoading] = useState(true);
  const [data,    setData]    = useState(null);
  const [error,   setError]   = useState("");
  const [search,  setSearch]  = useState("");
  const [page,    setPage]    = useState(1);
  const PAGE_SIZE = 10;

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getSampleDataPublic(sample.id);
        if (res.data.success) setData(res.data.data);
        else setError(res.data.message || "Failed to load");
      } catch (err) {
        setError(err.response?.data?.message || "Network error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [sample.id]);

  const filtered = data
    ? (search
        ? data.rows.filter((row) =>
            row.some((cell) => String(cell).toLowerCase().includes(search.toLowerCase()))
          )
        : data.rows)
    : [];

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows   = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "rgba(15,23,42,0.45)", backdropFilter: "blur(6px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        background: "#fff", borderRadius: 20, width: "100%", maxWidth: 860,
        maxHeight: "90vh", display: "flex", flexDirection: "column",
        boxShadow: "0 24px 64px rgba(37,99,235,0.18)",
        animation: "su 0.2s ease",
      }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            {sample.originalName?.match(/\.(csv|txt)$/i)
              ? <FileText size={18} className="text-blue-500" />
              : <FileSpreadsheet size={18} className="text-green-600" />}
            <div>
              <h3 className="font-bold text-gray-800 text-base leading-tight">{sample.originalName}</h3>
              <p className="text-xs text-gray-400">{sample.rowCount?.toLocaleString()} rows · {data?.headers?.length ?? "—"} columns</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 text-gray-400 transition"><X size={16} /></button>
        </div>

        {/* Search */}
        <div className="px-6 py-3 border-b border-gray-50">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search within data…"
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 size={28} className="text-blue-400 animate-spin" />
              <p className="text-sm text-gray-400">Loading data…</p>
            </div>
          ) : error ? (
            <div className="flex items-center gap-3 m-6 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
              <AlertTriangle size={16} /> {error}
            </div>
          ) : (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 sticky top-0">
                  {data?.headers?.map((h, i) => (
                    <th key={i} className="px-4 py-2.5 text-left font-bold text-gray-500 border-b border-gray-100 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr><td colSpan={data?.headers?.length ?? 1} className="text-center py-10 text-gray-400">No matching rows</td></tr>
                ) : (
                  pageRows.map((row, ri) => (
                    <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-gray-50/60"}>
                      {data.headers.map((_, ci) => (
                        <td key={ci} className="px-4 py-2.5 text-gray-700 whitespace-nowrap max-w-[180px] truncate">{String(row[ci] ?? "")}</td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {data && filtered.length > PAGE_SIZE && (
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "12px 20px", borderTop: "1px solid #f1f5f9",
            background: "#f8fafc", flexWrap: "wrap", gap: 8,
          }}>
            <span style={{ color: "#94a3b8", fontSize: 12 }}>
              Showing{" "}
              <strong style={{ color: "#475569" }}>
                {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)}
              </strong>
              {" "}of{" "}
              <strong style={{ color: "#475569" }}>{filtered.length}</strong> rows
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
              {/* Previous */}
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 3,
                  padding: "5px 11px", borderRadius: 8,
                  border: "1.5px solid #e2e8f0", background: "#fff",
                  color: page === 1 ? "#cbd5e1" : "#475569",
                  fontSize: 12, fontWeight: 600,
                  cursor: page === 1 ? "not-allowed" : "pointer",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                ‹ Previous
              </button>

              {/* Sliding window + dots */}
              {(() => {
                const winStart = Math.max(1, Math.min(page - 1, totalPages - 2));
                const winEnd   = Math.min(winStart + 2, totalPages);
                const showDots = winEnd < totalPages;
                const nodes = [];
                for (let pg = winStart; pg <= winEnd; pg++) {
                  const isActive = pg === page;
                  nodes.push(
                    <button key={pg} onClick={() => setPage(pg)} style={{
                      width: 30, height: 30, borderRadius: 8,
                      border: isActive ? "none" : "1.5px solid #e2e8f0",
                      background: isActive ? ACCENT : "#fff",
                      color: isActive ? "#fff" : "#475569",
                      fontSize: 12, fontWeight: isActive ? 800 : 500,
                      cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                      boxShadow: isActive ? "0 2px 8px #2563eb33" : "none",
                    }}>
                      {pg}
                    </button>
                  );
                }
                if (showDots) {
                  nodes.push(
                    <span key="dots" style={{ color: "#94a3b8", fontSize: 13, padding: "0 2px", lineHeight: "30px" }}>
                      ..
                    </span>
                  );
                }
                return nodes;
              })()}

              {/* Next */}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 3,
                  padding: "5px 11px", borderRadius: 8,
                  border: "1.5px solid #e2e8f0", background: "#fff",
                  color: page === totalPages ? "#cbd5e1" : "#475569",
                  fontSize: 12, fontWeight: 600,
                  cursor: page === totalPages ? "not-allowed" : "pointer",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                Next ›
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── User Data Files (Admin) ────────────────────────────────── */
function UserDataFiles() {
  const [allSamples,   setAllSamples]   = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [search,       setSearch]       = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [previewItem,  setPreviewItem]  = useState(null);
  const [currentPage,    setCurrentPage]    = useState(1);
  const [indivFilePage,  setIndivFilePage]  = useState(1);
  const FILES_PAGE_SIZE = 10;

  const fetchAll = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      setLoading(true);
      setError("");
      const res = await getAllSamplesAdmin(token);

      if (res.data.success) setAllSamples(res.data.data);
      else setError(res.data.message || "Failed to load data");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load user data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const fmtSize = (bytes) => {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const grouped = allSamples.reduce((acc, s) => {
    const uid = s.userId ?? "unknown";
    if (!acc[uid]) acc[uid] = { user: s.user, files: [] };
    acc[uid].files.push(s);
    return acc;
  }, {});

  const users        = Object.entries(grouped);
  const totalFiles   = allSamples.length;
  const totalUsers   = users.length;
  const totalRows    = allSamples.reduce((a, s) => a + (s.rowCount || 0), 0);

  const filteredUsers = users.filter(([, { user, files }]) => {
    const q = search.toLowerCase();
    return (
      `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.toLowerCase().includes(q) ||
      (user?.email ?? "").toLowerCase().includes(q) ||
      files.some((f) => f.originalName.toLowerCase().includes(q))
    );
  });

  const selectedFiles = selectedUser ? (grouped[selectedUser]?.files ?? []) : null;

  return (
    <>
      {previewItem && <DataPreviewModal sample={previewItem} onClose={() => setPreviewItem(null)} />}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Users", value: totalUsers,                  icon: Users,    color: "#2563eb", bg: "#eff6ff" },
          { label: "Total Files", value: totalFiles,                  icon: Database, color: "#7c3aed", bg: "#f5f3ff" },
          { label: "Total Rows",  value: totalRows.toLocaleString(),  icon: Layers,   color: "#059669", bg: "#f0fdf4" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-blue-100 shadow-sm px-5 py-4 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: s.bg }}>
              <s.icon size={20} color={s.color} />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-800">{loading ? "—" : s.value}</p>
              <p className="text-xs text-gray-400 font-semibold">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search + Refresh */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search} onChange={(e) => { setSearch(e.target.value); setSelectedUser(null); setCurrentPage(1); }}
            placeholder="Search by user name, email, or filename…"
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-blue-100 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-200 text-gray-700"
          />
        </div>
        <button onClick={fetchAll}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-blue-200 bg-white text-blue-600 hover:bg-blue-50 transition shadow-sm">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 size={32} className="text-blue-400 animate-spin" />
          <p className="text-sm text-gray-400">Loading user data…</p>
        </div>
      ) : error ? (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-600 rounded-2xl px-5 py-4">
          <AlertTriangle size={18} /> {error}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Database size={40} className="text-blue-100 mb-3" />
          <p className="text-sm font-semibold text-gray-500">No individual data found</p>
          <p className="text-xs text-gray-400 mt-1">Files uploaded via Individual Data tab will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left: user list */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 flex items-center gap-2" style={{ background: `linear-gradient(90deg, ${NAVY} 0%, ${ACCENT} 100%)` }}>
                <UserCircle2 size={15} className="text-white" />
                <span className="text-white font-bold text-sm">Users</span>
                <span className="ml-auto text-blue-200 text-xs">{filteredUsers.length} users</span>
              </div>
              <div className="divide-y divide-gray-50 max-h-[520px] overflow-y-auto">
                {filteredUsers.map(([uid, { user, files }]) => {
                  const isSelected = selectedUser === uid;
                  const initials   = getInitials(user?.firstName, user?.lastName);
                  return (
                    <div key={uid} onClick={() => { setSelectedUser(isSelected ? null : uid); setIndivFilePage(1); }}
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-all"
                      style={{
                        background: isSelected ? "#eff6ff" : "transparent",
                        borderLeft: isSelected ? `3px solid ${ACCENT}` : "3px solid transparent",
                      }}>
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                        style={{ background: isSelected ? ACCENT : "#e0e7ff", color: isSelected ? "#fff" : "#3730a3" }}>
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-800 truncate">{user?.firstName ?? "Unknown"} {user?.lastName ?? ""}</p>
                        <p className="text-[11px] text-gray-400 truncate">{user?.email ?? "—"}</p>
                        <p className="text-[10px] font-semibold text-blue-500 mt-0.5">{files.length} file{files.length !== 1 ? "s" : ""}</p>
                      </div>
                      {isSelected && <ChevronRight size={14} className="text-blue-500 flex-shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: file list */}
          <div className="lg:col-span-2">
            {!selectedUser ? (
              <div className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden">
                <div className="px-5 py-3 flex items-center gap-2" style={{ background: `linear-gradient(90deg, ${NAVY} 0%, ${ACCENT} 100%)` }}>
                  <Database size={15} className="text-white" />
                  <span className="text-white font-bold text-sm">All Individual Data Files</span>
                  <span className="ml-auto text-blue-200 text-xs">{allSamples.length} total</span>
                </div>
                <div className="grid px-5 py-2.5 bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider"
                  style={{ gridTemplateColumns: "2fr 1.2fr 0.8fr 0.8fr 1.2fr 80px" }}>
                  <span>File Name</span><span>User</span><span>Rows</span><span>Size</span><span>Uploaded</span><span>Action</span>
                </div>
                {(() => {
                  const totalFilePages = Math.max(1, Math.ceil(allSamples.length / FILES_PAGE_SIZE));
                  const safeFP         = Math.min(currentPage, totalFilePages);
                  const pageFiles      = allSamples.slice((safeFP - 1) * FILES_PAGE_SIZE, safeFP * FILES_PAGE_SIZE);
                  return (
                    <>
                      <div className="divide-y divide-gray-50">
                        {pageFiles.map((item) => {
                          const isCSV    = item.originalName?.match(/\.(csv|txt)$/i);
                          const initials = getInitials(item.user?.firstName, item.user?.lastName);
                          return (
                            <div key={item.id} className="grid items-center px-5 py-3 hover:bg-blue-50/40 transition-colors"
                              style={{ gridTemplateColumns: "2fr 1.2fr 0.8fr 0.8fr 1.2fr 80px" }}>
                              <div className="flex items-center gap-2 min-w-0">
                                {isCSV ? <FileText size={16} className="text-blue-400 flex-shrink-0" /> : <FileSpreadsheet size={16} className="text-green-600 flex-shrink-0" />}
                                <span className="text-xs font-semibold text-gray-800 truncate">{item.originalName}</span>
                              </div>
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                                  style={{ background: "#dbeafe", color: ACCENT }}>{initials}</div>
                                <span className="text-xs text-gray-600 truncate">{item.user?.firstName ?? "—"} {item.user?.lastName ?? ""}</span>
                              </div>
                              <span className="text-xs text-gray-500">{item.rowCount?.toLocaleString()}</span>
                              <span className="text-xs text-gray-400">{fmtSize(item.fileSize)}</span>
                              <div className="flex items-center gap-1 text-[10px] text-gray-400">
                                <Calendar size={10} />
                                {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                              </div>
                              <button onClick={() => setPreviewItem(item)}
                                className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-blue-200 text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white transition-all">
                                <Eye size={11} /> View
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Pagination bar */}
                      {totalFilePages > 1 && (
                        <div style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          padding: "12px 20px", borderTop: "1px solid #f1f5f9",
                          background: "#f8fafc", flexWrap: "wrap", gap: 8,
                        }}>
                          <span style={{ color: "#94a3b8", fontSize: 12 }}>
                            Showing{" "}
                            <strong style={{ color: "#475569" }}>
                              {Math.min((safeFP - 1) * FILES_PAGE_SIZE + 1, allSamples.length)}–{Math.min(safeFP * FILES_PAGE_SIZE, allSamples.length)}
                            </strong>
                            {" "}of{" "}
                            <strong style={{ color: "#475569" }}>{allSamples.length}</strong> files
                          </span>
                          <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                            {/* Previous */}
                            <button
                              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                              disabled={safeFP === 1}
                              style={{
                                display: "inline-flex", alignItems: "center", gap: 3,
                                padding: "5px 11px", borderRadius: 8,
                                border: "1.5px solid #e2e8f0", background: "#fff",
                                color: safeFP === 1 ? "#cbd5e1" : "#475569",
                                fontSize: 12, fontWeight: 600,
                                cursor: safeFP === 1 ? "not-allowed" : "pointer",
                                fontFamily: "'DM Sans', sans-serif",
                              }}
                            >
                              ‹ Previous
                            </button>

                            {/* Sliding 3-page window + dots */}
                            {(() => {
                              const winStart = Math.max(1, Math.min(safeFP - 1, totalFilePages - 2));
                              const winEnd   = Math.min(winStart + 2, totalFilePages);
                              const showDots = winEnd < totalFilePages;
                              const nodes = [];
                              for (let pg = winStart; pg <= winEnd; pg++) {
                                const isActive = pg === safeFP;
                                nodes.push(
                                  <button key={pg} onClick={() => setCurrentPage(pg)} style={{
                                    width: 30, height: 30, borderRadius: 8,
                                    border: isActive ? "none" : "1.5px solid #e2e8f0",
                                    background: isActive ? ACCENT : "#fff",
                                    color: isActive ? "#fff" : "#475569",
                                    fontSize: 12, fontWeight: isActive ? 800 : 500,
                                    cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                                    boxShadow: isActive ? "0 2px 8px #2563eb33" : "none",
                                  }}>
                                    {pg}
                                  </button>
                                );
                              }
                              if (showDots) {
                                nodes.push(
                                  <span key="dots" style={{ color: "#94a3b8", fontSize: 13, padding: "0 2px", lineHeight: "30px" }}>
                                    ..
                                  </span>
                                );
                              }
                              return nodes;
                            })()}

                            {/* Next */}
                            <button
                              onClick={() => setCurrentPage((p) => Math.min(totalFilePages, p + 1))}
                              disabled={safeFP === totalFilePages}
                              style={{
                                display: "inline-flex", alignItems: "center", gap: 3,
                                padding: "5px 11px", borderRadius: 8,
                                border: "1.5px solid #e2e8f0", background: "#fff",
                                color: safeFP === totalFilePages ? "#cbd5e1" : "#475569",
                                fontSize: 12, fontWeight: 600,
                                cursor: safeFP === totalFilePages ? "not-allowed" : "pointer",
                                fontFamily: "'DM Sans', sans-serif",
                              }}
                            >
                              Next ›
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            ) : (
              <div className="space-y-4">
                {(() => {
                  const { user, files } = grouped[selectedUser];
                  const initials = getInitials(user?.firstName, user?.lastName);
                  return (
                    <>
                      <div className="bg-white rounded-2xl border border-blue-100 shadow-sm px-5 py-4 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center text-base font-bold flex-shrink-0"
                          style={{ background: ACCENT, color: "#fff" }}>{initials}</div>
                        <div className="flex-1">
                          <h3 className="text-base font-black text-gray-800">{user?.firstName ?? "Unknown"} {user?.lastName ?? ""}</h3>
                          <p className="text-xs text-gray-400">{user?.email ?? "—"}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: "#dbeafe", color: ACCENT }}>ID: {selectedUser}</span>
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: "#f0fdf4", color: "#15803d" }}>{files.length} file{files.length !== 1 ? "s" : ""}</span>
                          </div>
                        </div>
                        <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-gray-600 p-1 transition"><X size={16} /></button>
                      </div>

                      <div className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden">
                        <div className="px-5 py-3 flex items-center gap-2" style={{ background: `linear-gradient(90deg, ${NAVY} 0%, ${ACCENT} 100%)` }}>
                          <FileSpreadsheet size={15} className="text-white" />
                          <span className="text-white font-bold text-sm">Uploaded Files</span>
                          <span className="ml-auto text-blue-200 text-xs">{files.length} files</span>
                        </div>
                        <div className="grid px-5 py-2.5 bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider"
                          style={{ gridTemplateColumns: "2.5fr 0.8fr 0.8fr 1.2fr 80px" }}>
                          <span>File Name</span><span>Rows</span><span>Size</span><span>Uploaded</span><span>Action</span>
                        </div>
                        {(() => {
                          const totalIndivPages = Math.max(1, Math.ceil(files.length / FILES_PAGE_SIZE));
                          const safeIP = Math.min(indivFilePage, totalIndivPages);
                          const pageFiles = files.slice((safeIP - 1) * FILES_PAGE_SIZE, safeIP * FILES_PAGE_SIZE);
                          return (
                            <>
                              <div className="divide-y divide-gray-50 max-h-[380px] overflow-y-auto">
                                {pageFiles.map((item) => {
                                  const isCSV = item.originalName?.match(/\.(csv|txt)$/i);
                                  return (
                                    <div key={item.id} className="grid items-center px-5 py-3 hover:bg-blue-50/40 transition-colors"
                                      style={{ gridTemplateColumns: "2.5fr 0.8fr 0.8fr 1.2fr 80px" }}>
                                      <div className="flex items-center gap-2 min-w-0">
                                        {isCSV ? <FileText size={15} className="text-blue-400 flex-shrink-0" /> : <FileSpreadsheet size={15} className="text-green-600 flex-shrink-0" />}
                                        <span className="text-xs font-semibold text-gray-800 truncate">{item.originalName}</span>
                                      </div>
                                      <span className="text-xs text-gray-500">{item.rowCount?.toLocaleString()}</span>
                                      <span className="text-xs text-gray-400">{fmtSize(item.fileSize)}</span>
                                      <div className="flex items-center gap-1 text-[10px] text-gray-400">
                                        <Calendar size={10} />
                                        {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                      </div>
                                      <button onClick={() => setPreviewItem(item)}
                                        className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-blue-200 text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white transition-all">
                                        <Eye size={11} /> View
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>

                              {/* Individual user file pagination */}
                              {totalIndivPages > 1 && (
                                <div style={{
                                  display: "flex", alignItems: "center", justifyContent: "space-between",
                                  padding: "12px 20px", borderTop: "1px solid #f1f5f9",
                                  background: "#f8fafc", flexWrap: "wrap", gap: 8,
                                }}>
                                  <span style={{ color: "#94a3b8", fontSize: 12 }}>
                                    Showing{" "}
                                    <strong style={{ color: "#475569" }}>
                                      {Math.min((safeIP - 1) * FILES_PAGE_SIZE + 1, files.length)}–{Math.min(safeIP * FILES_PAGE_SIZE, files.length)}
                                    </strong>
                                    {" "}of{" "}
                                    <strong style={{ color: "#475569" }}>{files.length}</strong> files
                                  </span>
                                  <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                                    <button
                                      onClick={() => setIndivFilePage((p) => Math.max(1, p - 1))}
                                      disabled={safeIP === 1}
                                      style={{
                                        display: "inline-flex", alignItems: "center", gap: 3,
                                        padding: "5px 11px", borderRadius: 8,
                                        border: "1.5px solid #e2e8f0", background: "#fff",
                                        color: safeIP === 1 ? "#cbd5e1" : "#475569",
                                        fontSize: 12, fontWeight: 600,
                                        cursor: safeIP === 1 ? "not-allowed" : "pointer",
                                        fontFamily: "'DM Sans', sans-serif",
                                      }}
                                    >
                                      ‹ Previous
                                    </button>
                                    {(() => {
                                      const winStart = Math.max(1, Math.min(safeIP - 1, totalIndivPages - 2));
                                      const winEnd   = Math.min(winStart + 2, totalIndivPages);
                                      const showDots = winEnd < totalIndivPages;
                                      const nodes = [];
                                      for (let pg = winStart; pg <= winEnd; pg++) {
                                        const isActive = pg === safeIP;
                                        nodes.push(
                                          <button key={pg} onClick={() => setIndivFilePage(pg)} style={{
                                            width: 30, height: 30, borderRadius: 8,
                                            border: isActive ? "none" : "1.5px solid #e2e8f0",
                                            background: isActive ? ACCENT : "#fff",
                                            color: isActive ? "#fff" : "#475569",
                                            fontSize: 12, fontWeight: isActive ? 800 : 500,
                                            cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                                            boxShadow: isActive ? "0 2px 8px #2563eb33" : "none",
                                          }}>
                                            {pg}
                                          </button>
                                        );
                                      }
                                      if (showDots) {
                                        nodes.push(
                                          <span key="dots" style={{ color: "#94a3b8", fontSize: 13, padding: "0 2px", lineHeight: "30px" }}>
                                            ..
                                          </span>
                                        );
                                      }
                                      return nodes;
                                    })()}
                                    <button
                                      onClick={() => setIndivFilePage((p) => Math.min(totalIndivPages, p + 1))}
                                      disabled={safeIP === totalIndivPages}
                                      style={{
                                        display: "inline-flex", alignItems: "center", gap: 3,
                                        padding: "5px 11px", borderRadius: 8,
                                        border: "1.5px solid #e2e8f0", background: "#fff",
                                        color: safeIP === totalIndivPages ? "#cbd5e1" : "#475569",
                                        fontSize: 12, fontWeight: 600,
                                        cursor: safeIP === totalIndivPages ? "not-allowed" : "pointer",
                                        fontFamily: "'DM Sans', sans-serif",
                                      }}
                                    >
                                      Next ›
                                    </button>
                                  </div>
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

 
/* ─── Main Page ──────────────────────────────────────────────── */
export default function ProjectMembership() {
  const [activeTab, setActiveTab] = useState("userdata");

  const tabs = [
    // { id: "members",  label: "Project Members", icon: Building2 },
    { id: "userdata", label: "User Data Files",  icon: Database  },
  ];

  return (
    <PageLayout>
      <div style={{
        minHeight: "100vh", background: "#f0f6ff",
        fontFamily: "'DM Sans', sans-serif", padding: "32px 36px",
      }}>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 14, marginBottom: 26 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 11,
                background: "linear-gradient(135deg,#1e3a8a,#2563eb)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Building2 size={19} color="#fff" />
              </div>
              <h1 style={{ margin: 0, color: "#0f172a", fontSize: 23, fontWeight: 800, letterSpacing: -0.4 }}>
                Project Memberships
              </h1>
            </div>
            <p style={{ margin: 0, color: "#64748b", fontSize: 13 }}>
              Manage project members and view all user data files
            </p>
          </div>
        </div>

        {/* Tab Bar */}
        <div style={{
          display: "flex", gap: 4, marginBottom: 24,
          background: "#fff", padding: 6, borderRadius: 14,
          border: "1.5px solid #dbeafe", width: "fit-content",
          boxShadow: "0 1px 6px #2563eb08",
        }}>
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                style={{
                  display: "flex", alignItems: "center", gap: 7,
                  padding: "8px 18px", borderRadius: 10, border: "none",
                  cursor: "pointer", fontSize: 13, fontWeight: 700,
                  fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
                  background: active ? "linear-gradient(135deg,#1e3a8a,#2563eb)" : "transparent",
                  color: active ? "#fff" : "#64748b",
                  boxShadow: active ? "0 4px 12px #2563eb25" : "none",
                }}
              >
                <Icon size={14} /> {label}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        {activeTab === "members"  && <ProjectMembers />}
        {activeTab === "userdata" && <UserDataFiles  />}
      </div>
    </PageLayout>
  );
}