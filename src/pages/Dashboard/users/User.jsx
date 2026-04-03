import { useState, useEffect, useRef } from "react";
import axios from "axios";
import PageLayout from "../../../Components/PageLayout";
import AddUser from "./UserAdd";
import SendMail from "./SendMail"; // ← NEW

/* ─── CONFIG ─────────────────────────────────────────────── */
const API = import.meta.env.VITE_API_URL;

const SITE_META = {
  ALL: { label: "All Sites",  color: "#6366f1", bg: "#eef2ff", dot: "#6366f1" },
  IBS: { label: "IBS",        color: "#0f1f5c", bg: "#e8edf8", dot: "#0f1f5c" },
  CHS: { label: "CHS",        color: "#047857", bg: "#ecfdf5", dot: "#047857" },
  WCL: { label: "WCL",        color: "#b45309", bg: "#fffbeb", dot: "#b45309" },
};

const ROLE_META = {
  admin: { color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  user:  { color: "#0369a1", bg: "#e0f2fe", border: "#bae6fd" },
};

/* ─── HELPERS ────────────────────────────────────────────── */
const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

function avatar(first = "", last = "") {
  return `${first[0] || "?"}${last[0] || ""}`.toUpperCase();
}

function fmtDate(d) {
  return new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

/* ─── MODAL WRAPPER ──────────────────────────────────────── */
function Modal({ title, onClose, children }) {
  useEffect(() => {
    const esc = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-[1000] backdrop-blur-sm" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl w-[90%] max-w-[540px] shadow-2xl animate-slide-in overflow-hidden">
        <div className="flex items-center justify-between p-7 border-b border-slate-100 bg-gradient-to-br from-slate-900/5 to-indigo-500/5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-900 to-blue-600 flex items-center justify-center text-white">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
              </svg>
            </div>
            <span className="font-extrabold text-base text-slate-900">{title}</span>
          </div>
          <button className="w-8 h-8 rounded-lg bg-slate-100 border-0 cursor-pointer text-slate-500 flex items-center justify-center transition-all hover:bg-slate-200" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ─── CONFIRM DIALOG ─────────────────────────────────────── */
function Confirm({ name, onConfirm, onClose }) {
  return (
    <Modal title="Delete User" onClose={onClose}>
      <div className="p-7">
        <div className="w-14 h-14 rounded-2xl bg-red-50 border-2 border-red-200 flex items-center justify-center mx-auto mt-1">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
            <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
          </svg>
        </div>
        <p className="text-slate-800 text-base font-semibold text-center mt-3 mb-1.5">
          Delete <span className="text-slate-900">{name}</span>?
        </p>
        <p className="text-slate-500 text-sm text-center mb-6">
          This action cannot be undone.
        </p>
        <div className="flex gap-2.5 justify-center">
          <button className="px-5.5 py-2.5 rounded-xl border-[1.5px] border-slate-200 bg-white text-slate-700 text-sm font-semibold cursor-pointer" onClick={onClose}>Cancel</button>
          <button className="px-5.5 py-2.5 rounded-xl border-0 bg-gradient-to-r from-red-600 to-red-500 text-white text-sm font-bold cursor-pointer shadow-lg" onClick={onConfirm}>Delete User</button>
        </div>
      </div>
    </Modal>
  );
}

/* ─── EDIT MODAL ─────────────────────────────────────────── */
function EditModal({ user, onSave, onClose }) {
  const [form, setForm] = useState({
    firstName:      user.firstName,
    lastName:       user.lastName,
    email:          user.email,
    role:           user.role,
    website:        user.website        || "IBS",
    coinBalance:    user.coinBalance    ?? 0,
    companyName:    user.companyName    || "",
    companyAddress: user.companyAddress || "",
  });
  const [saving, setSaving] = useState(false);
  const [err,    setErr]    = useState("");

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    if (!form.firstName || !form.lastName || !form.email) {
      setErr("Name and email are required."); return;
    }
    setSaving(true); setErr("");
    try {
      await onSave(user.id, form);
    } catch (e) {
      setErr(e?.response?.data?.message || "Save failed.");
    } finally { setSaving(false); }
  };

  return (
    <Modal title="Edit User" onClose={onClose}>
      <div className="p-5 pl-7 pr-7 pt-5 pb-7 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3.5">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">First Name</span>
            <input className="px-3.5 py-2.5 border-[1.5px] border-slate-200 rounded-xl text-sm font-sans outline-none text-slate-800 bg-slate-50 focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all" value={form.firstName} onChange={set("firstName")} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Last Name</span>
            <input className="px-3.5 py-2.5 border-[1.5px] border-slate-200 rounded-xl text-sm font-sans outline-none text-slate-800 bg-slate-50 focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all" value={form.lastName} onChange={set("lastName")} />
          </label>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Email Address</span>
          <input className="px-3.5 py-2.5 border-[1.5px] border-slate-200 rounded-xl text-sm font-sans outline-none text-slate-800 bg-slate-50 focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all" type="email" value={form.email} onChange={set("email")} />
        </label>
        <div className="grid grid-cols-2 gap-3.5">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Role</span>
            <select className="px-3.5 py-2.5 border-[1.5px] border-slate-200 rounded-xl text-sm font-sans outline-none text-slate-800 bg-slate-50 focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all" value={form.role} onChange={set("role")}>
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Website</span>
            <select className="px-3.5 py-2.5 border-[1.5px] border-slate-200 rounded-xl text-sm font-sans outline-none text-slate-800 bg-slate-50 focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all" value={form.website} onChange={set("website")}>
              <option value="IBS">IBS</option>
              <option value="CHS">CHS</option>
              <option value="WCL">WCL</option>
            </select>
          </label>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Coin Balance</span>
          <input className="px-3.5 py-2.5 border-[1.5px] border-slate-200 rounded-xl text-sm font-sans outline-none text-slate-800 bg-slate-50 focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all" type="number" min="0" value={form.coinBalance} onChange={set("coinBalance")} />
        </label>
        <div className="h-px bg-slate-100 my-1" />
        <p className="m-0 text-[11px] font-bold text-slate-400 tracking-wider uppercase">Company</p>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Company Name</span>
          <input className="px-3.5 py-2.5 border-[1.5px] border-slate-200 rounded-xl text-sm font-sans outline-none text-slate-800 bg-slate-50 focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all" placeholder="e.g. Acme Corp" value={form.companyName} onChange={set("companyName")} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Company Address</span>
          <textarea
            className="px-3.5 py-2.5 border-[1.5px] border-slate-200 rounded-xl text-sm font-sans outline-none text-slate-800 bg-slate-50 focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all resize-y min-h-[72px] leading-6"
            placeholder="Street, City, State, PIN"
            value={form.companyAddress}
            onChange={set("companyAddress")}
          />
        </label>
        {err && <div className="bg-red-50 border border-red-200 rounded-xl p-[11px_14px] text-red-600 text-sm font-medium">{err}</div>}
        <div className="flex gap-2.5 justify-end mt-1">
          <button className="px-5.5 py-2.5 rounded-xl border-[1.5px] border-slate-200 bg-white text-slate-700 text-sm font-semibold cursor-pointer" onClick={onClose}>Cancel</button>
          <button className={`px-5.5 py-2.5 rounded-xl border-0 bg-gradient-to-r from-slate-900 to-blue-600 text-white text-sm font-bold cursor-pointer shadow-lg transition-all ${saving ? "opacity-70" : ""}`} onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* ─── SORT ICON ──────────────────────────────────────────── */
function SortIcon({ k, sortKey, sortDir }) {
  if (sortKey !== k) return <span className="ml-0.5 text-slate-300">↕</span>;
  return <span className="ml-0.5">{sortDir === "asc" ? "↑" : "↓"}</span>;
}

/* ══════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════ */
export default function Users() {
  const [users,        setUsers]        = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [site,         setSite]         = useState("ALL");
  const [search,       setSearch]       = useState("");
  const [sortKey,      setSortKey]      = useState("createdAt");
  const [sortDir,      setSortDir]      = useState("desc");
  const [editUser,     setEditUser]     = useState(null);
  const [delUser,      setDelUser]      = useState(null);
  const [showAddUser,  setShowAddUser]  = useState(false);
  const [mailUser,     setMailUser]     = useState(null); // ← NEW: user to email
  const [toast,        setToast]        = useState(null);
  const toastTimer = useRef(null);

  /* fetch */
  const fetchUsers = async () => {
    setLoading(true); setError("");
    try {
      const { data } = await axios.get(`${API}/auth/users`, authHeader());
      setUsers(data.data || []);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to load users.");
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  /* toast */
  const showToast = (msg, type = "ok") => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  /* delete */
  const handleDelete = async id => {
    try {
      await axios.delete(`${API}/auth/users/${id}`, authHeader());
      setUsers(u => u.filter(x => x.id !== id));
      showToast("User deleted successfully.");
    } catch (e) {
      showToast(e?.response?.data?.message || "Delete failed.", "err");
    } finally { setDelUser(null); }
  };

  /* edit save */
  const handleSave = async (id, form) => {
    const { data } = await axios.put(`${API}/auth/users/${id}`, form, authHeader());
    const updated = data.data;
    setUsers(u => u.map(x => x.id === id ? { ...x, ...updated } : x));
    setEditUser(null);
    showToast("User updated successfully.");
  };

  /* add user */
  const handleCreated = newUser => {
    setUsers(u => [newUser, ...u]);
    showToast(`User "${newUser.firstName} ${newUser.lastName}" created successfully!`);
    setShowAddUser(false);
    fetchUsers();
  };

  /* sort toggle */
  const toggleSort = key => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  /* derived list */
  const counts = Object.fromEntries(
    Object.keys(SITE_META).map(k => [
      k,
      k === "ALL" ? users.length : users.filter(u => (u.website || "IBS") === k).length,
    ])
  );

  const filtered = users
    .filter(u => site === "ALL" || (u.website || "IBS") === site)
    .filter(u => {
      const q = search.toLowerCase();
      return !q || [u.firstName, u.lastName, u.email, u.referralCode, u.companyName]
        .some(v => v?.toLowerCase().includes(q));
    })
    .sort((a, b) => {
      let va = a[sortKey], vb = b[sortKey];
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      return sortDir === "asc" ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
    });

  return (
    <PageLayout>
        <div className="px-6 py-5 lg:px-8 lg:py-6">
      {/* ── Toast ── */}
      {toast && (
        <div className={`fixed top-6 right-6 z-[2000] px-5 py-3.5 rounded-xl text-sm font-bold shadow-xl animate-slide-in flex items-center gap-2 ${
          toast.type === "err"
            ? "bg-red-50 border border-red-200 text-red-600"
            : "bg-green-50 border border-green-200 text-green-600"
        }`}>
          <span className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-[11px] font-extrabold flex-shrink-0 ${
            toast.type === "ok" ? "bg-green-600 text-white" : "bg-red-600 text-white"
          }`}>
            {toast.type === "ok" ? "✓" : "✕"}
          </span>
          {toast.msg}
        </div>
      )}

      {/* Add User Full-Page Panel */}
      {showAddUser && (
        <AddUser onClose={() => setShowAddUser(false)} onCreated={handleCreated} />
      )}

      {/* Edit / Delete / Send Mail Modals */}
      {editUser && (
        <EditModal user={editUser} onSave={handleSave} onClose={() => setEditUser(null)} />
      )}
      {delUser && (
        <Confirm
          name={`${delUser.firstName} ${delUser.lastName}`}
          onConfirm={() => handleDelete(delUser.id)}
          onClose={() => setDelUser(null)}
        />
      )}
      {/* ── SEND MAIL MODAL ── */}
      {mailUser && (
        <SendMail
          user={mailUser}
          onClose={() => {
            setMailUser(null);
            showToast("Email sent successfully!", "ok");
          }}
        />
      )}

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-7 flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-[14px] bg-gradient-to-br from-slate-900 to-blue-600 flex items-center justify-center shadow-lg flex-shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 m-0 tracking-tight">User Management</h1>
            <p className="text-sm text-slate-500 mt-0.5 mx-0 mb-0">All registered users across IBS · CHS · WCL</p>
          </div>
        </div>

        <div className="flex gap-2.5 items-center">
          <button className={`flex items-center gap-1.75 px-4.5 py-2.5 rounded-xl border-[1.5px] border-slate-200 bg-white text-slate-700 text-sm font-semibold cursor-pointer transition-all shadow-sm ${loading ? "" : "hover:bg-slate-50"}`} onClick={fetchUsers} disabled={loading}>
            <span className={`inline-block text-[15px] ${loading ? "animate-spin" : ""}`}>⟳</span>
            {loading ? "Loading…" : "Refresh"}
          </button>
          <button className="flex items-center gap-1.75 px-5 py-2.5 rounded-xl border-0 bg-gradient-to-r from-slate-900 to-blue-600 text-white text-sm font-bold cursor-pointer font-inherit shadow-lg transition-all hover:shadow-xl" onClick={() => setShowAddUser(true)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add User
          </button>
        </div>
      </div>

      {/* ── Stats Bar ── */}
      <div className="grid grid-cols-4 gap-3.5 mb-5.5">
        {Object.entries(SITE_META).map(([key, meta]) => (
          <button
            key={key}
            className="bg-white rounded-xl border-[1.5px] border-slate-200 p-4 cursor-pointer transition-all text-left shadow-sm hover:shadow-md"
            style={site === key ? { borderColor: meta.color, background: meta.bg, boxShadow: `0 0 0 2px ${meta.color}22` } : {}}
            onClick={() => setSite(key)}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: meta.dot }} />
              <span
                className="min-w-[28px] h-[22px] rounded-[20px] inline-flex items-center justify-center text-[12px] font-bold px-2 transition-all"
                style={site === key ? { background: meta.color, color: "#fff" } : { background: "#e2e8f0", color: "#64748b" }}
              >
                {counts[key]}
              </span>
            </div>
            <div className="text-base font-bold mb-0.5" style={site === key ? { color: meta.color } : { color: "#334155" }}>
              {meta.label}
            </div>
            <div className="text-[11px] font-medium" style={site === key ? { color: `${meta.color}99` } : { color: "#94a3b8" }}>
              {key === "ALL" ? "Total users" : `${key} platform`}
            </div>
          </button>
        ))}
      </div>

      {/* ── Search ── */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[280px] max-w-[520px]">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className="w-full px-9.5 py-2.5 border-[1.5px] border-slate-200 rounded-xl text-sm font-sans outline-none text-slate-800 bg-white transition-all shadow-sm focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] box-border"
            placeholder="Search by name, email, company or referral code…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-100 border-0 rounded-lg text-slate-500 cursor-pointer w-5 h-5 flex items-center justify-center" onClick={() => setSearch("")}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 text-sm font-bold whitespace-nowrap">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <strong>{filtered.length}</strong> result{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* ── Error ── */}
      {error && <div className="bg-red-50 border border-red-200 rounded-xl p-[11px_14px] text-red-600 text-sm font-medium">{error}</div>}

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-[0_2px_20px_rgba(15,31,92,0.07)]">
        {loading && !users.length ? (
          <div className="flex flex-col items-center justify-center p-[70px_20px]">
            <div className="w-9.5 h-9.5 rounded-full border-3 border-slate-200 border-t-blue-600 animate-spin"></div>
            <p className="text-slate-400 mt-4 text-sm">Loading users…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-[70px_20px]">
            <div className="text-[44px]">🔍</div>
            <p className="text-slate-500 mt-3 font-semibold text-base">No users found</p>
            <p className="text-slate-400 text-sm mt-1">Try adjusting your search or filter</p>
          </div>
        ) : (
          <table className="w-full border-collapse min-w-[1160px]">
            <thead>
              <tr>
                {[
                  { key: "firstName",   label: "Member" },
                  { key: "email",       label: "Email" },
                  { key: "companyName", label: "Company" },
                  { key: "website",     label: "Site" },
                  { key: "role",        label: "Role" },
                  { key: "coinBalance", label: "Coins" },
                  { key: "referralCode",label: "Referral" },
                  { key: "createdAt",   label: "Joined" },
                  { key: null,          label: "Actions" },
                ].map(col => (
                  <th
                    key={col.label}
                    className={`px-4.5 py-3.5 text-left text-[11px] font-bold text-slate-500 tracking-wider uppercase bg-slate-50 border-b-2 border-slate-200 select-none whitespace-nowrap ${col.key ? "cursor-pointer" : "cursor-default"}`}
                    onClick={() => col.key && toggleSort(col.key)}
                  >
                    {col.label} {col.key && <SortIcon k={col.key} sortKey={sortKey} sortDir={sortDir} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => {
                const ws = u.website || "IBS";
                const wm = SITE_META[ws] || SITE_META.IBS;
                const rm = ROLE_META[u.role] || ROLE_META.user;
                return (
                  <tr key={u.id} className="bg-white hover:bg-blue-50/50 transition-colors">
                    {/* Member */}
                    <td className="px-4.5 py-3.5 text-sm text-slate-700 align-middle border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-9.5 h-9.5 rounded-xl flex items-center justify-center text-white text-xs font-extrabold flex-shrink-0 shadow-md" style={{ background: `linear-gradient(135deg, ${wm.color}dd, ${wm.color})` }}>
                          {avatar(u.firstName, u.lastName)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{u.firstName} {u.lastName}</div>
                          <div className="text-[10px] font-semibold text-indigo-500 bg-indigo-50 rounded-md px-1.75 mt-0.75 inline-block tracking-[0.03em]">Member</div>
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="px-4.5 py-3.5 text-sm text-slate-700 align-middle border-b border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                          <polyline points="22,6 12,13 2,6"/>
                        </svg>
                        <span className="text-slate-600 text-xs">{u.email}</span>
                      </div>
                    </td>

                    {/* Company */}
                    <td className="px-4.5 py-3.5 text-sm text-slate-700 align-middle border-b border-slate-100">
                      {u.companyName ? (
                        <div>
                          <div className="font-semibold text-xs text-slate-800">{u.companyName}</div>
                          {u.companyAddress && (
                            <div className="text-[11px] text-slate-400 mt-0.5 max-w-[160px] whitespace-nowrap overflow-hidden text-ellipsis">{u.companyAddress}</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-300 text-xs">—</span>
                      )}
                    </td>

                    {/* Site */}
                    <td className="px-4.5 py-3.5 text-sm text-slate-700 align-middle border-b border-slate-100">
                      <span className="inline-flex items-center gap-1.25 px-2.5 py-1 rounded-[20px] text-[11px] font-bold whitespace-nowrap" style={{ background: wm.bg, color: wm.color, border: `1px solid ${wm.color}30` }}>
                        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: wm.dot }} />
                        {ws}
                      </span>
                    </td>

                    {/* Role */}
                    <td className="px-4.5 py-3.5 text-sm text-slate-700 align-middle border-b border-slate-100">
                      <span className="inline-flex items-center gap-1.25 px-2.5 py-1 rounded-[20px] text-[11px] font-bold whitespace-nowrap" style={{ background: rm.bg, color: rm.color, border: `1px solid ${rm.border}` }}>
                        {u.role}
                      </span>
                    </td>

                    {/* Coins */}
                    <td className="px-4.5 py-3.5 text-sm text-slate-700 align-middle border-b border-slate-100">
                      <span className="font-bold text-amber-600 text-[13px] tabular-nums"><img src="/images/Coin_CHS.png" alt="Coin" className="w-8 h-8 inline mr-1" /> {(u.coinBalance ?? 0).toLocaleString()}</span>
                    </td>

                    {/* Referral */}
                    <td className="px-4.5 py-3.5 text-sm text-slate-700 align-middle border-b border-slate-100">
                      <code className="bg-slate-100 border border-slate-200 rounded-lg px-2.25 py-0.75 text-[11px] font-mono font-bold text-slate-900">{u.referralCode || "—"}</code>
                    </td>

                    {/* Joined */}
                    <td className="px-4.5 py-3.5 text-sm text-slate-700 align-middle border-b border-slate-100">
                      <div className="flex items-center gap-1.25">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="18" rx="2"/>
                          <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                          <line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>
                        <span className="text-slate-500 text-xs whitespace-nowrap">{fmtDate(u.createdAt)}</span>
                      </div>
                    </td>

                    {/* Actions — Edit | Send | Delete */}
                    <td className="px-4.5 py-3.5 text-sm text-slate-700 align-middle border-b border-slate-100">
                      <div className="flex gap-1.5">
                        {/* Edit */}
                        <button
                          className="inline-flex items-center gap-1.25 px-3.25 py-1.5 rounded-lg border-[1.5px] border-blue-200 bg-blue-50 text-blue-600 text-xs font-semibold cursor-pointer whitespace-nowrap transition-all hover:bg-blue-100"
                          onClick={() => setEditUser(u)}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                          </svg>
                          Edit
                        </button>

                        {/* ── SEND MAIL BUTTON ── */}
                        <button
                          className="inline-flex items-center gap-1.25 px-3.25 py-1.5 rounded-lg border-[1.5px] border-indigo-200 bg-indigo-50 text-indigo-600 text-xs font-semibold cursor-pointer whitespace-nowrap transition-all hover:bg-indigo-100"
                          onClick={() => setMailUser(u)}
                          title={`Send email to ${u.email}`}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                            <polyline points="22,6 12,13 2,6"/>
                          </svg>
                          Send
                        </button>

                        {/* Delete */}
                        <button
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border-[1.5px] border-red-200 bg-red-50 text-red-600 cursor-pointer transition-all hover:bg-red-100"
                          onClick={() => setDelUser(u)}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Footer ── */}
      {!loading && (
        <div className="mt-4.5 text-xs text-slate-400 text-right">
          Showing <strong className="text-slate-900">{filtered.length}</strong> of <strong className="text-slate-900">{users.length}</strong> users
          {site !== "ALL" && <> · filtered by <strong style={{ color: SITE_META[site]?.color }}>{SITE_META[site]?.label}</strong></>}
          {search && <> · matching "<strong className="text-indigo-500">{search}</strong>"</>}
        </div>
      )}
    </div>
    </PageLayout>
  );
}