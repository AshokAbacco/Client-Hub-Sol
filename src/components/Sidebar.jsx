import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users, Package,
  BarChart2, FileText, Settings, LogOut,
  ChevronRight, Menu, X, FolderOpen, Shield,
} from "lucide-react";

const NAVY   = "#0f1f5c";
const ACCENT = "#1d4ed8";

/* ─────────────────────────────────────────────────────────────
   NAV ITEMS — each item has an `allowedRoles` array.
   - ["admin", "user"]  → visible to everyone
   - ["admin"]          → admin only
   ───────────────────────────────────────────────────────────── */
const NAV_ITEMS = [
  {
    icon:         LayoutDashboard,
    label:        "Dashboard",
    path:         "/dashboard",
    allowedRoles: ["admin", "user"],
  },
  {
    icon:         FolderOpen,
    label:        "My Projects",
    path:         "/my-projects",
    allowedRoles: ["admin", "user"],
  },
  {
    icon:         Package,
    label:        "Projects Memberships",
    path:         "/projects",
    allowedRoles: ["admin"],
  },
  {
    icon:         Users,
    label:        "Samples",
    path:         "/upload-samples",
    allowedRoles: ["admin"],
  },
  {
    icon:         Users,
    label:        "Members Data",
    path:         "/members",
    allowedRoles: ["admin"],
  },
  {
    icon:         FileText,
    label:        "Refer & Earn",
    path:         "/references",
    allowedRoles: ["admin", "user"],
  },
  {
    icon:         Users,
    label:        "Users",
    path:         "/users",
    allowedRoles: ["admin"],
  },
];

/* ── Logout Confirmation Modal ── */
const LogoutModal = ({ onConfirm, onCancel }) => (
  <>
    {/* Backdrop */}
    <div
      onClick={onCancel}
      style={{
        position:       "fixed",
        inset:          0,
        background:     "rgba(0,0,0,0.55)",
        zIndex:         2000,
        backdropFilter: "blur(4px)",
        animation:      "fadeIn .18s ease",
      }}
    />

    {/* Modal box */}
    <div style={{
      position:      "fixed",
      top:           "50%",
      left:          "50%",
      transform:     "translate(-50%, -50%)",
      zIndex:        2001,
      background:    "#fff",
      borderRadius:  20,
      boxShadow:     "0 32px 80px rgba(0,0,0,0.25)",
      padding:       "40px 36px 32px",
      width:         "min(90vw, 390px)",
      textAlign:     "center",
      fontFamily:    "'Outfit','Segoe UI',sans-serif",
      animation:     "popIn .22s cubic-bezier(.34,1.56,.64,1)",
    }}>

      {/* Icon circle */}
      <div style={{
        width:          68,
        height:         68,
        borderRadius:   "50%",
        background:     "rgba(239,68,68,0.09)",
        display:        "flex",
        alignItems:     "center",
        justifyContent: "center",
        margin:         "0 auto 22px",
        border:         "2px solid rgba(239,68,68,0.18)",
      }}>
        <LogOut size={28} color="#ef4444" />
      </div>

      {/* Title */}
      <h2 style={{ margin: "0 0 10px", fontSize: 21, fontWeight: 700, color: "#111827" }}>
        Confirm Logout
      </h2>

      {/* Sub-text */}
      <p style={{ margin: "0 0 30px", fontSize: 14, color: "#6b7280", lineHeight: 1.65 }}>
        Are you sure you want to log out?<br />
        You will need to sign in again to access your account.
      </p>

      {/* Buttons */}
      <div style={{ display: "flex", gap: 12 }}>
        {/* Cancel */}
        <button
          onClick={onCancel}
          style={{
            flex:         1,
            padding:      "11px 20px",
            borderRadius: 10,
            border:       "1.5px solid #e5e7eb",
            background:   "#f9fafb",
            color:        "#374151",
            fontSize:     14,
            fontWeight:   600,
            cursor:       "pointer",
            fontFamily:   "inherit",
            transition:   "all .18s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background  = "#f3f4f6";
            e.currentTarget.style.borderColor = "#d1d5db";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background  = "#f9fafb";
            e.currentTarget.style.borderColor = "#e5e7eb";
          }}
        >
          Cancel
        </button>

        {/* Confirm logout */}
        <button
          onClick={onConfirm}
          style={{
            flex:           1,
            padding:        "11px 20px",
            borderRadius:   10,
            border:         "none",
            background:     "linear-gradient(135deg, #ef4444, #dc2626)",
            color:          "#fff",
            fontSize:       14,
            fontWeight:     600,
            cursor:         "pointer",
            fontFamily:     "inherit",
            display:        "flex",
            alignItems:     "center",
            justifyContent: "center",
            gap:            7,
            transition:     "all .18s",
            boxShadow:      "0 4px 14px rgba(239,68,68,0.35)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "linear-gradient(135deg, #dc2626, #b91c1c)";
            e.currentTarget.style.boxShadow  = "0 6px 18px rgba(239,68,68,0.45)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "linear-gradient(135deg, #ef4444, #dc2626)";
            e.currentTarget.style.boxShadow  = "0 4px 14px rgba(239,68,68,0.35)";
          }}
        >
          <LogOut size={14} />
          Yes, Logout
        </button>
      </div>
    </div>

    <style>{`
      @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
      @keyframes popIn  {
        from { opacity: 0; transform: translate(-50%,-50%) scale(.86); }
        to   { opacity: 1; transform: translate(-50%,-50%) scale(1);   }
      }
    `}</style>
  </>
);

export default function Sidebar() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const [collapsed,       setCollapsed]       = useState(false);
  const [mobileOpen,      setMobileOpen]      = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false); // ← NEW

  /* ── Read logged-in user from storage ── */
  const user = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("user") ||
        sessionStorage.getItem("user") ||
        "{}"
      );
    } catch { return {}; }
  })();

  const role = (user?.role || "user").toLowerCase();

  /* ── Filter nav items by role ── */
  const visibleNavItems = NAV_ITEMS.filter((item) =>
    item.allowedRoles.includes(role)
  );

  /* ── Logout helpers ── */
  const handleLogoutClick   = () => setShowLogoutModal(true);
  const handleLogoutCancel  = () => setShowLogoutModal(false);
  const handleLogoutConfirm = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  /* ── Role badge helper ── */
  const RoleBadge = () => {
    const isAdmin = role === "admin";
    return (
      <div style={{
        display:       "inline-flex",
        alignItems:    "center",
        gap:           4,
        fontSize:      10,
        fontWeight:    700,
        padding:       "2px 7px",
        borderRadius:  20,
        background:    isAdmin ? "rgba(96,165,250,0.18)" : "rgba(255,255,255,0.08)",
        color:         isAdmin ? "#93c5fd" : "rgba(255,255,255,0.4)",
        letterSpacing: ".04em",
        textTransform: "uppercase",
        marginTop:     1,
      }}>
        {isAdmin && <Shield size={9} />}
        {isAdmin ? "Admin" : "User"}
      </div>
    );
  };

  /* ── Reusable nav button ── */
  const NavButton = ({ icon: Icon, label, path, active }) => (
    <button
      onClick={() => navigate(path)}
      title={collapsed ? label : undefined}
      style={{
        width:          "100%",
        display:        "flex",
        alignItems:     "center",
        gap:            12,
        padding:        collapsed ? "11px 0" : "11px 12px",
        justifyContent: collapsed ? "center" : "flex-start",
        borderRadius:   10,
        border:         "none",
        cursor:         "pointer",
        background:     active
          ? `linear-gradient(90deg, ${ACCENT}cc, ${ACCENT}88)`
          : "transparent",
        color:          active ? "#fff" : "rgba(255,255,255,0.55)",
        fontSize:       14,
        fontWeight:     active ? 600 : 400,
        fontFamily:     "'Outfit','Segoe UI',sans-serif",
        transition:     "all .2s",
        position:       "relative",
        whiteSpace:     "nowrap",
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.07)";
        e.currentTarget.style.color = "#fff";
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = "transparent";
        e.currentTarget.style.color = active ? "#fff" : "rgba(255,255,255,0.55)";
      }}
    >
      {active && !collapsed && (
        <div style={{
          position:     "absolute",
          left:         0,
          top:          "20%",
          height:       "60%",
          width:        3,
          borderRadius: 2,
          background:   "#60a5fa",
        }} />
      )}
      <Icon size={16} style={{ flexShrink: 0 }} />
      {!collapsed && <span style={{ flex: 1, textAlign: "left" }}>{label}</span>}
      {!collapsed && active && <ChevronRight size={13} style={{ opacity: 0.7 }} />}
    </button>
  );

  /* ── Main sidebar content ── */
  const SidebarContent = () => (
    <div style={{
      width:         collapsed ? 72 : 260,
      height:        "100vh",
      background:    `linear-gradient(180deg, ${NAVY} 0%, #0a1540 100%)`,
      display:       "flex",
      flexDirection: "column",
      transition:    "width .3s cubic-bezier(.22,1,.36,1)",
      overflow:      "hidden",
      position:      "relative",
      flexShrink:    0,
    }}>

      {/* Decorative circles */}
      <div style={{ position:"absolute", width:180, height:180, top:-60, right:-60, borderRadius:"50%", border:"1.5px solid rgba(255,255,255,0.06)", pointerEvents:"none" }} />
      <div style={{ position:"absolute", width:120, height:120, bottom:80, left:-50, borderRadius:"50%", border:"1.5px solid rgba(255,255,255,0.05)", pointerEvents:"none" }} />

      {/* ── Logo ── */}
      <div style={{
        padding:        collapsed ? "24px 0" : "24px 20px",
        display:        "flex",
        alignItems:     "center",
        justifyContent: collapsed ? "center" : "space-between",
        borderBottom:   "1px solid rgba(255,255,255,0.08)",
        minHeight:      72,
      }}>
        {!collapsed && (
          <div style={{ display:"flex", alignItems:"center", gap:10, overflow:"hidden" }}>
            <div style={{
              width:46, height:46, borderRadius:12, flexShrink:0,
              background:`linear-gradient(135deg, ${ACCENT}, #60a5fa)`,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:15, fontWeight:800, color:"#fff",
            }}>
              CHS
            </div>
            <div style={{ overflow:"hidden" }}>
              <div style={{ color:"#fff", fontWeight:700, fontSize:13, whiteSpace:"nowrap", letterSpacing:".02em" }}>
                Client Hub
              </div>
              <div style={{ color:"rgba(255,255,255,0.45)", fontSize:11, whiteSpace:"nowrap" }}>
                Solutions
              </div>
            </div>
          </div>
        )}

        {collapsed && (
          <div style={{
            width:36, height:36, borderRadius:10,
            background:`linear-gradient(135deg, ${ACCENT}, #60a5fa)`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:15, fontWeight:800, color:"#fff", flexShrink:0,
          }}>
            CHS
          </div>
        )}

        <button
          onClick={() => setCollapsed((c) => !c)}
          style={{
            background:     "rgba(255,255,255,0.08)",
            border:         "none",
            cursor:         "pointer",
            width:          28,
            height:         28,
            borderRadius:   8,
            display:        "flex",
            alignItems:     "center",
            justifyContent: "center",
            color:          "rgba(255,255,255,0.6)",
            transition:     "background .2s",
            flexShrink:     0,
            marginLeft:     collapsed ? 0 : 8,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.15)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}
        >
          <Menu size={14} />
        </button>
      </div>

      {/* ── Role banner ── */}
      {role === "admin" && (
        <div style={{
          margin:         collapsed ? "10px 8px" : "10px 12px",
          padding:        collapsed ? "8px 0" : "8px 12px",
          borderRadius:   10,
          background:     "rgba(96,165,250,0.10)",
          border:         "1px solid rgba(96,165,250,0.20)",
          display:        "flex",
          alignItems:     "center",
          justifyContent: collapsed ? "center" : "flex-start",
          gap:            8,
        }}>
          <Shield size={14} color="#93c5fd" style={{ flexShrink: 0 }} />
          {!collapsed && (
            <span style={{ color:"#93c5fd", fontSize:11, fontWeight:700, letterSpacing:".05em", textTransform:"uppercase" }}>
              Admin Access
            </span>
          )}
        </div>
      )}

      {/* ── Nav items ── */}
      <nav style={{ flex:1, padding:"12px 10px", display:"flex", flexDirection:"column", gap:2, overflowY:"auto" }}>
        {!collapsed && (
          <div style={{ color:"rgba(255,255,255,0.3)", fontSize:10, fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", padding:"8px 10px 4px", marginBottom:2 }}>
            Main Menu
          </div>
        )}

        {visibleNavItems.map(({ icon, label, path }) => (
          <NavButton
            key={path}
            icon={icon}
            label={label}
            path={path}
            active={isActive(path)}
          />
        ))}
      </nav>

      {/* ── User profile + logout ── */}
      <div style={{
        margin:         10,
        borderRadius:   12,
        background:     "rgba(255,255,255,0.06)",
        padding:        collapsed ? "12px 0" : "12px 14px",
        display:        "flex",
        alignItems:     "center",
        gap:            10,
        justifyContent: collapsed ? "center" : "flex-start",
      }}>
        {/* Avatar */}
        <div style={{
          width:46, height:46, borderRadius:"50%", flexShrink:0,
          background:`linear-gradient(135deg, ${ACCENT}, #60a5fa)`,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:16, fontWeight:700, color:"#fff",
          border:"2px solid rgba(96,165,250,0.3)",
        }}>
          {user?.firstName?.[0]?.toUpperCase() || "U"}
        </div>

        {!collapsed && (
          <>
            <div style={{ flex:1, overflow:"hidden" }}>
              <div style={{ color:"#fff", fontSize:13, fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                {user?.firstName || "User"} {user?.lastName || ""}
              </div>
              <RoleBadge />
            </div>

            {/* Logout button — opens modal */}
            <button
              onClick={handleLogoutClick}
              title="Logout"
              style={{
                background:   "none",
                border:       "none",
                cursor:       "pointer",
                color:        "rgba(255,255,255,0.4)",
                display:      "flex",
                padding:      4,
                borderRadius: 6,
                transition:   "color .2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#f87171")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.4)")}
            >
              <LogOut size={15} />
            </button>
          </>
        )}

        {/* Collapsed: logout button below avatar */}
        {collapsed && (
          <div style={{ position:"absolute", bottom:16, left:0, width:72, display:"flex", justifyContent:"center" }}>
            <button
              onClick={handleLogoutClick}
              title="Logout"
              style={{
                background:   "rgba(248,113,113,0.12)",
                border:       "1px solid rgba(248,113,113,0.2)",
                cursor:       "pointer",
                color:        "#f87171",
                display:      "flex",
                padding:      "7px",
                borderRadius: 8,
                transition:   "all .2s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "#f87171"; e.currentTarget.style.color = "#fff"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(248,113,113,0.12)"; e.currentTarget.style.color = "#f87171"; }}
            >
              <LogOut size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        nav::-webkit-scrollbar { width: 0; }
      `}</style>

      {/* ── Logout confirmation modal ── */}
      {showLogoutModal && (
        <LogoutModal
          onConfirm={handleLogoutConfirm}
          onCancel={handleLogoutCancel}
        />
      )}

      {/* Desktop sidebar */}
      <div style={{ display:"flex" }} className="sidebar-desktop">
        <SidebarContent />
      </div>

      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen((o) => !o)}
        style={{
          display:"none", position:"fixed", top:16, left:16, zIndex:1000,
          background:NAVY, border:"none", borderRadius:10, cursor:"pointer",
          width:40, height:40, alignItems:"center", justifyContent:"center",
          color:"#fff", boxShadow:"0 4px 16px rgba(15,31,92,0.3)",
        }}
        className="mobile-menu-btn"
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            display:"none", position:"fixed", inset:0,
            background:"rgba(0,0,0,0.5)", zIndex:998,
          }}
          className="mobile-overlay"
        />
      )}

      {/* Mobile drawer */}
      <div
        style={{
          display:"none", position:"fixed", top:0, left:0, zIndex:999,
          transform: mobileOpen ? "translateX(0)" : "translateX(-100%)",
          transition:"transform .3s cubic-bezier(.22,1,.36,1)",
        }}
        className="mobile-drawer"
      >
        <SidebarContent />
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar-desktop { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
          .mobile-overlay  { display: block !important; }
          .mobile-drawer   { display: block !important; }
        }
      `}</style>
    </>
  );
}