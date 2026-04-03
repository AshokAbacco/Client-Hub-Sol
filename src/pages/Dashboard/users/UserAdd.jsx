import { useState } from "react";
import axios from "axios";


/* ─── CONFIG ─────────────────────────────────────────────── */
const API = import.meta.env.VITE_API_URL;

/* ─── STYLES ─────────────────────────────────────────────── */
const S = {
  pageOverlay: {
    position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)",
    zIndex: 900, backdropFilter: "blur(6px)",
    display: "flex", alignItems: "stretch", justifyContent: "flex-end",
  },
  addPage: {
    display: "flex", width: "min(900px, 96vw)",
    background: "#fff",
    boxShadow: "-20px 0 80px rgba(0,0,0,0.18)",
    animation: "slideInRight .25s ease",
    borderRadius: "20px 0 0 20px",
    overflow: "hidden",
  },
  addSidebar: {
    width: 230, flexShrink: 0,
    background: "linear-gradient(180deg, #0f1f5c 0%, #1d4ed8 100%)",
    padding: "28px 20px",
    display: "flex", flexDirection: "column",
  },
  addMain: {
    flex: 1, display: "flex", flexDirection: "column",
    background: "#fff", overflow: "hidden",
  },
  addTopBar: {
    display: "flex", alignItems: "flex-start", justifyContent: "space-between",
    padding: "24px 28px 20px", borderBottom: "1px solid #f1f5f9",
    background: "linear-gradient(135deg, #f8fafc, #f0f4ff)",
  },
  tabBody: {
    padding: "28px 28px",
    display: "flex", flexDirection: "column", gap: 20,
  },
  addFooter: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "16px 28px",
    borderTop: "1px solid #f1f5f9",
    background: "#fafbfc",
  },
  tipBox: {
    display: "flex", alignItems: "flex-start", gap: 10,
    padding: "12px 16px", borderRadius: 12,
    background: "#eef2ff", border: "1px solid #c7d2fe",
    color: "#4338ca", fontSize: 12, fontWeight: 500,
    marginTop: 4,
  },
  row2:  { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  lbl:   { fontSize: 11, fontWeight: 700, color: "#64748b", letterSpacing: ".05em", textTransform: "uppercase" },
  inp: {
    padding: "10px 13px", border: "1.5px solid #e2e8f0", borderRadius: 11,
    fontSize: 13, fontFamily: "inherit", outline: "none",
    color: "#1e293b", background: "#f8fafc",
    transition: "border-color .2s, box-shadow .2s",
  },
  closeBtn: {
    width: 32, height: 32, borderRadius: 8,
    background: "#f1f5f9", border: "none", cursor: "pointer",
    color: "#64748b", display: "flex", alignItems: "center", justifyContent: "center",
    transition: "all .15s", flexShrink: 0,
  },
  errBox: {
    background: "#fef2f2", border: "1px solid #fecaca",
    borderRadius: 10, padding: "11px 14px",
    color: "#dc2626", fontSize: 13, fontWeight: 500,
  },
  btnPrimary: {
    padding: "10px 22px", borderRadius: 10, border: "none",
    background: "linear-gradient(135deg, #0f1f5c, #1d4ed8)",
    color: "#fff", fontSize: 13, fontWeight: 700,
    cursor: "pointer", fontFamily: "inherit",
    boxShadow: "0 4px 12px rgba(15,31,92,0.25)", transition: "all .2s",
  },
  btnSuccess: {
    padding: "10px 24px", borderRadius: 10, border: "none",
    background: "linear-gradient(135deg, #059669, #10b981)",
    color: "#fff", fontSize: 13, fontWeight: 700,
    cursor: "pointer", fontFamily: "inherit",
    boxShadow: "0 4px 12px rgba(5,150,105,0.25)", transition: "all .2s",
  },
  btnSecondary: {
    padding: "10px 22px", borderRadius: 10,
    border: "1.5px solid #e2e8f0", background: "#fff",
    color: "#374151", fontSize: 13, fontWeight: 600,
    cursor: "pointer", fontFamily: "inherit",
  },
};

const SITE_META = {
  IBS: { color: "#0f1f5c", bg: "#e8edf8", dot: "#0f1f5c" },
  CHS: { color: "#047857", bg: "#ecfdf5", dot: "#047857" },
  WCL: { color: "#b45309", bg: "#fffbeb", dot: "#b45309" },
};

/* ─── HELPERS ────────────────────────────────────────────── */
const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

/* ─── TABS ───────────────────────────────────────────────── */
const ADD_TABS = [
  { id: 0, label: "Personal Info",    icon: "👤" },
  { id: 1, label: "Company Info",     icon: "🏢" },
  { id: 2, label: "Access & Site",    icon: "🔐" },
  // { id: 3, label: "Coins & Referral", icon: "🪙" },
];

const EMPTY_FORM = {
  firstName:      "",
  lastName:       "",
  email:          "",
  password:       "",
  companyName:    "",
  companyAddress: "",
  role:           "user",
  website:        "IBS",
  coinBalance:    0,
  referralCode:   "",
};

/* ══════════════════════════════════════════════════════════
   ADD USER PAGE
══════════════════════════════════════════════════════════ */
export default function AddUser({ onClose, onCreated }) {
  const [tab,    setTab]    = useState(0);
  const [form,   setForm]   = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [err,    setErr]    = useState("");
  const [showPw, setShowPw] = useState(false);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  /* ── Validation ── */
  const validate = () => {
    if (!form.firstName.trim()) return { msg: "First name is required.",     tab: 0 };
    if (!form.lastName.trim())  return { msg: "Last name is required.",      tab: 0 };
    if (!form.email.trim())     return { msg: "Email address is required.",  tab: 0 };
    if (!form.password.trim())  return { msg: "Password is required.",       tab: 0 };
    if (form.password.length < 6) return { msg: "Password must be at least 6 characters.", tab: 0 };
    return null;
  };

  /* ── Submit → POST /api/auth/register ── */
  const submit = async () => {
    const v = validate();
    if (v) { setErr(v.msg); setTab(v.tab); return; }

    setSaving(true); setErr("");
    try {
      const payload = {
        firstName:      form.firstName.trim(),
        lastName:       form.lastName.trim(),
        email:          form.email.trim(),
        password:       form.password,
        role:           form.role,
        website:        form.website,
        companyName:    form.companyName.trim()    || undefined,
        companyAddress: form.companyAddress.trim() || undefined,
        coinBalance:    Number(form.coinBalance)   || 0,
        referralCode:   form.referralCode.trim().toUpperCase() || undefined,
      };

      const { data } = await axios.post(
        `${API}/auth/register`,
        payload,
        authHeader(),
      );

      if (onCreated) onCreated(data.user);
      if (onClose)   onClose();
    } catch (e) {
      setErr(e?.response?.data?.message || "Failed to create user.");
    } finally {
      setSaving(false);
    }
  };

  /* ── Tab content ── */
  const tabContent = () => {
    switch (tab) {

      /* Tab 0 — Personal Info */
      case 0: return (
        <div style={S.tabBody}>
          <div style={S.row2}>
            <label style={S.field}>
              <span style={S.lbl}>First Name <span style={{ color: "#ef4444" }}>*</span></span>
              <input style={S.inp} placeholder="John" value={form.firstName} onChange={set("firstName")} />
            </label>
            <label style={S.field}>
              <span style={S.lbl}>Last Name <span style={{ color: "#ef4444" }}>*</span></span>
              <input style={S.inp} placeholder="Doe" value={form.lastName} onChange={set("lastName")} />
            </label>
          </div>

          <label style={S.field}>
            <span style={S.lbl}>Email Address <span style={{ color: "#ef4444" }}>*</span></span>
            <input style={S.inp} type="email" placeholder="john@example.com" value={form.email} onChange={set("email")} />
          </label>

          <label style={S.field}>
            <span style={S.lbl}>Password <span style={{ color: "#ef4444" }}>*</span></span>
            <div style={{ position: "relative" }}>
              <input
                style={{ ...S.inp, width: "100%", boxSizing: "border-box", paddingRight: 44 }}
                type={showPw ? "text" : "password"}
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={set("password")}
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94a3b8", fontSize: 13, padding: 0 }}
              >
                {showPw ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          <div style={S.tipBox}>
            <span>💡</span>
            <span>A unique referral code will be auto-generated for this user upon creation.</span>
          </div>
        </div>
      );

      /* Tab 1 — Company Info */
      case 1: return (
        <div style={S.tabBody}>
          <label style={S.field}>
            <span style={S.lbl}>Company Name</span>
            <input style={S.inp} placeholder="e.g. Acme Corp Pvt Ltd" value={form.companyName} onChange={set("companyName")} />
          </label>

          <label style={S.field}>
            <span style={S.lbl}>Company Address</span>
            <textarea
              style={{ ...S.inp, resize: "vertical", minHeight: 120, lineHeight: 1.6 }}
              placeholder={"Street Address\nCity, State, PIN\nCountry"}
              value={form.companyAddress}
              onChange={set("companyAddress")}
            />
          </label>

          <div style={S.tipBox}>
            <span>💡</span>
            <span>Company info is optional and can be updated later from the Edit screen.</span>
          </div>
        </div>
      );

      /* Tab 2 — Access & Site */
      case 2: return (
        <div style={S.tabBody}>
          <div style={S.row2}>
            <label style={S.field}>
              <span style={S.lbl}>Role</span>
              <select style={S.inp} value={form.role} onChange={set("role")}>
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </label>
            <label style={S.field}>
              <span style={S.lbl}>Website / Site</span>
              <select style={S.inp} value={form.website} onChange={set("website")}>
                {["IBS", "CHS", "WCL"].map(w => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </select>
            </label>
          </div>

          {/* Site preview cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginTop: 4 }}>
            {["IBS", "CHS", "WCL"].map(w => {
              const m   = SITE_META[w];
              const sel = form.website === w;
              return (
                <button
                  key={w}
                  onClick={() => setForm(f => ({ ...f, website: w }))}
                  style={{
                    padding: "14px 12px", borderRadius: 12, cursor: "pointer",
                    border: `2px solid ${sel ? m.color : "#e2e8f0"}`,
                    background: sel ? m.bg : "#fff",
                    textAlign: "center", transition: "all .15s",
                    boxShadow: sel ? `0 0 0 3px ${m.color}22` : "none",
                  }}
                >
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: m.dot, margin: "0 auto 6px" }} />
                  <div style={{ fontWeight: 700, fontSize: 13, color: sel ? m.color : "#374151" }}>{w}</div>
                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{w.toLowerCase()}soln.com</div>
                </button>
              );
            })}
          </div>

          <div style={S.tipBox}>
            <span>🔐</span>
            <span>Admins have full access to the dashboard. Regular users can only access their own data.</span>
          </div>
        </div>
      );

      /* Tab 3 — Coins & Referral */
      case 3: return (
        <div style={S.tabBody}>
          <label style={S.field}>
            <span style={S.lbl}>Initial Coin Balance</span>
            <input
              style={S.inp} type="number" min="0"
              placeholder="0"
              value={form.coinBalance}
              onChange={set("coinBalance")}
            />
          </label>

          <label style={S.field}>
            <span style={S.lbl}>Referred By (Referral Code)</span>
            <input
              style={{ ...S.inp, textTransform: "uppercase", fontFamily: "monospace", letterSpacing: ".05em" }}
              placeholder="IBS-AB-301"
              value={form.referralCode}
              onChange={e => setForm(f => ({ ...f, referralCode: e.target.value.toUpperCase() }))}
            />
          </label>

          {form.coinBalance > 0 && (
            <div style={{ ...S.tipBox, background: "#fffbeb", border: "1px solid #fde68a", color: "#92400e" }}>
              <span>🪙</span>
              <span>
                User will start with <strong>{Number(form.coinBalance).toLocaleString()} coins</strong>
                {" "}(≈ ${(form.coinBalance * 0.25).toFixed(2)} USD value).
              </span>
            </div>
          )}

          <div style={S.tipBox}>
            <span>💡</span>
            <span>If a valid referral code is entered, the referrer will automatically receive 200 bonus coins.</span>
          </div>
        </div>
      );

      default: return null;
    }
  };

  /* ── Render ── */
  return (
    <div style={S.pageOverlay}>
      <div style={S.addPage}>

        {/* ── Sidebar ── */}
        <div style={S.addSidebar}>
          {/* Header */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ width: 44, height: 44, borderRadius: 14, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <line x1="19" y1="8" x2="19" y2="14"/>
                <line x1="22" y1="11" x2="16" y2="11"/>
              </svg>
            </div>
            <div style={{ color: "#fff", fontWeight: 800, fontSize: 16, lineHeight: 1.3 }}>Create New User</div>
            <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 12, marginTop: 4 }}>Fill in the steps to register</div>
          </div>

          {/* Tab nav */}
          {ADD_TABS.map(t => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setErr(""); }}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "11px 14px", borderRadius: 12, marginBottom: 6,
                border: "none", cursor: "pointer", textAlign: "left",
                fontWeight: tab === t.id ? 700 : 500, fontSize: 13,
                background: tab === t.id ? "rgba(255,255,255,0.18)" : "transparent",
                color: tab === t.id ? "#fff" : "rgba(255,255,255,0.6)",
                transition: "all .15s",
              }}
            >
              <span style={{
                width: 28, height: 28, borderRadius: 8, fontSize: 14,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: tab === t.id ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)",
              }}>{t.icon}</span>
              {t.label}
            </button>
          ))}

          {/* Progress dots */}
          <div style={{ display: "flex", gap: 6, marginTop: "auto", paddingTop: 28 }}>
            {ADD_TABS.map(t => (
              <div key={t.id} style={{
                height: 4, flex: 1, borderRadius: 4,
                background: tab >= t.id ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.2)",
                transition: "background .2s",
              }} />
            ))}
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginTop: 6 }}>
            Step {tab + 1} of {ADD_TABS.length}
          </div>
        </div>

        {/* ── Main Content ── */}
        <div style={S.addMain}>

          {/* Top bar */}
          <div style={S.addTopBar}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#0f172a" }}>
                {ADD_TABS[tab].icon} {ADD_TABS[tab].label}
              </div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>
                {tab === 0 && "Enter the user's personal details and login credentials."}
                {tab === 1 && "Optionally add company details for this user."}
                {tab === 2 && "Set the user's role and assign them to a website."}
                {tab === 3 && "Configure starting coin balance and referral code."}
              </div>
            </div>
            {onClose && (
              <button style={S.closeBtn} onClick={onClose}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            )}
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            {tabContent()}
          </div>

          {/* Error */}
          {err && <div style={{ ...S.errBox, margin: "0 28px 8px" }}>{err}</div>}

          {/* Footer navigation */}
          <div style={S.addFooter}>
            <button
              style={{ ...S.btnSecondary, opacity: tab === 0 ? 0.4 : 1 }}
              onClick={() => { setTab(t => Math.max(0, t - 1)); setErr(""); }}
              disabled={tab === 0}
            >
              ← Back
            </button>
            <div style={{ display: "flex", gap: 10 }}>
              <button style={S.btnSecondary} onClick={onClose}>Cancel</button>
              {tab < ADD_TABS.length - 1 ? (
                <button style={S.btnPrimary} onClick={() => { setTab(t => t + 1); setErr(""); }}>
                  Next →
                </button>
              ) : (
                <button
                  style={{ ...S.btnSuccess, opacity: saving ? 0.7 : 1 }}
                  onClick={submit}
                  disabled={saving}
                >
                  {saving ? "Creating…" : "✓ Create User"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}