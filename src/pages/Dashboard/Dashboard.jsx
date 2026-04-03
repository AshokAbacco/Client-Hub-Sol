import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
// import axios from "axios";
import {
  Users, FileSpreadsheet, Download, Upload,
  TrendingUp, Clock, RefreshCw, AlertTriangle,
  FileText, Database, Mail, Calendar, Shield,
  FolderOpen, Layers, HardDrive, BarChart2,
  Eye, ArrowRight, CheckCircle2,
} from "lucide-react";
import PageLayout from "../../Components/PageLayout";

const NAVY   = "#0f1f5c";
const ACCENT = "#1d4ed8";
// const API    = import.meta.env.VITE_API_URL;
import { getAllSamplesAdmin, getDownloadLeads, getMySamples } from "../../api";

/* ─── tiny helpers ───────────────────────────────────────────── */
function fmtSize(bytes) {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
function fmtDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}

/* ─── Stat Card ─────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, sub, color, loading }) {
  return (
    <div
      style={{
        background: "#fff", borderRadius: 20, padding: "24px 22px",
        boxShadow: "0 2px 16px rgba(15,31,92,0.07)",
        border: "1px solid #e8eeff",
        transition: "transform .2s, box-shadow .2s",
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 10px 32px rgba(15,31,92,0.13)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)";    e.currentTarget.style.boxShadow = "0 2px 16px rgba(15,31,92,0.07)"; }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{
          width: 46, height: 46, borderRadius: 14,
          background: `${color}18`,
          display: "flex", alignItems: "center", justifyContent: "center",
          color,
        }}>
          <Icon size={22} />
        </div>
        <span style={{
          fontSize: 10, fontWeight: 700, letterSpacing: "0.08em",
          color: "#94a3b8", textTransform: "uppercase",
          background: "#f8faff", border: "1px solid #e0e7ff",
          padding: "3px 8px", borderRadius: 20,
        }}>
          Live
        </span>
      </div>
      <div style={{ color: "#64748b", fontSize: 12, fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        {label}
      </div>
      {loading ? (
        <div style={{ height: 32, background: "#f1f5f9", borderRadius: 8, animation: "pulse 1.5s infinite" }} />
      ) : (
        <div style={{ color: NAVY, fontSize: 28, fontWeight: 900, letterSpacing: "-0.02em", lineHeight: 1 }}>
          {value}
        </div>
      )}
      {sub && !loading && (
        <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 6 }}>{sub}</div>
      )}
    </div>
  );
}

/* ─── Section heading ────────────────────────────────────────── */
function SectionHead({ icon: Icon, title, action, onAction }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: `${ACCENT}15`,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: ACCENT,
        }}>
          <Icon size={15} />
        </div>
        <h3 style={{ color: NAVY, fontWeight: 800, fontSize: 15, margin: 0 }}>{title}</h3>
      </div>
      {action && (
        <button onClick={onAction} style={{
          background: "none", border: "none", cursor: "pointer",
          color: ACCENT, fontSize: 12, fontWeight: 700,
          display: "flex", alignItems: "center", gap: 4,
        }}>
          {action} <ArrowRight size={12} />
        </button>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════
   ADMIN DASHBOARD VIEW
══════════════════════════════════════════ */
function AdminDashboard({ user, loading, error, samples, leads, onRefresh }) {
  const navigate = useNavigate();

  const totalFiles      = samples.length;
  const totalRows       = samples.reduce((s, f) => s + (f.rowCount  || 0), 0);
  const totalSize       = samples.reduce((s, f) => s + (f.fileSize  || 0), 0);
  const totalLeads      = leads.length;
  const downloadedLeads = leads.filter(l => l.downloadedAt).length;
  const recentSamples   = [...samples].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const sortedLeads     = [...leads].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const recentLeads     = sortedLeads.slice(0, 7);

  const [leadsPage, setLeadsPage] = useState(1);
  const [modalLead, setModalLead] = useState(null);
  const allLeadsRef = useRef(null);
  const LEADS_PER_PAGE = 7;
  const totalLeadsPages = Math.ceil(sortedLeads.length / LEADS_PER_PAGE);
  const pagedLeads = sortedLeads.slice((leadsPage - 1) * LEADS_PER_PAGE, leadsPage * LEADS_PER_PAGE);

  function scrollToAllLeads() {
    setLeadsPage(1);
    setTimeout(() => {
      allLeadsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  return (
    <div style={{ padding: "36px 32px", maxWidth: 1400, margin: "0 auto" }}>

      {/* Lead Detail Modal */}
      {modalLead && (
        <div
          onClick={() => setModalLead(null)}
          style={{
            position: "fixed", inset: 0, zIndex: 9999,
            background: "rgba(15,31,92,0.45)", backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: "#fff", borderRadius: 24, padding: 36,
              width: "min(520px, 95vw)", boxShadow: "0 24px 80px rgba(15,31,92,0.22)",
              border: "1px solid #e0e7ff",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: "50%",
                  background: `${ACCENT}18`, color: ACCENT,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 900, fontSize: 20,
                }}>
                  {modalLead.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div style={{ color: NAVY, fontWeight: 800, fontSize: 16 }}>{modalLead.name}</div>
                  <div style={{
                    display: "inline-flex", alignItems: "center", gap: 4, marginTop: 3,
                    fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20,
                    background: modalLead.downloadedAt ? "#dcfce7" : "#fef9c3",
                    color: modalLead.downloadedAt ? "#16a34a" : "#a16207",
                  }}>
                    {modalLead.downloadedAt ? "✓ Downloaded" : "⏳ Pending"}
                  </div>
                </div>
              </div>
              <button onClick={() => setModalLead(null)} style={{
                width: 32, height: 32, borderRadius: "50%",
                background: "#f1f5f9", border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#64748b", fontSize: 18, fontWeight: 700,
              }}>×</button>
            </div>
            {[
              { label: "Email",          value: modalLead.email,       link: `mailto:${modalLead.email}` },
              { label: "Company",        value: modalLead.companyName  },
              { label: "Address",        value: modalLead.address      },
              { label: "Phone",          value: modalLead.phone        },
              { label: "File Requested", value: modalLead.sampleName   },
              { label: "Requested On",   value: fmtDate(modalLead.createdAt) },
              { label: "Downloaded At",  value: modalLead.downloadedAt ? fmtDate(modalLead.downloadedAt) : "—" },
            ].map(({ label, value, link }) => value ? (
              <div key={label} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
                <div style={{ color: "#94a3b8", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", minWidth: 110, paddingTop: 1 }}>{label}</div>
                <div style={{ color: NAVY, fontSize: 13, fontWeight: 600, flex: 1 }}>
                  {link ? <a href={link} style={{ color: ACCENT, textDecoration: "none" }}>{value}</a> : value}
                </div>
              </div>
            ) : null)}
            <button onClick={() => setModalLead(null)} style={{
              marginTop: 24, width: "100%", padding: "12px 0", borderRadius: 12, border: "none",
              background: `linear-gradient(135deg, ${NAVY}, ${ACCENT})`,
              color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer",
            }}>Close</button>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 32, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span style={{
              fontSize: 10, fontWeight: 800, letterSpacing: "0.15em",
              color: ACCENT, textTransform: "uppercase",
              background: `${ACCENT}12`, border: `1px solid ${ACCENT}30`,
              padding: "3px 10px", borderRadius: 20,
              display: "inline-flex", alignItems: "center", gap: 5,
            }}>
              <Shield size={10} /> Admin Panel
            </span>
          </div>
          <h1 style={{ color: NAVY, fontWeight: 900, fontSize: 28, letterSpacing: "-0.02em", margin: 0 }}>
            Dashboard Overview
          </h1>
          <p style={{ color: "#64748b", fontSize: 14, marginTop: 4, margin: "4px 0 0" }}>
            Welcome back, <strong>{user?.firstName}</strong> — here's your real-time platform overview.
          </p>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          style={{
            display: "flex", alignItems: "center", gap: 7,
            background: "#fff", border: "1.5px solid #dde6ff",
            borderRadius: 12, padding: "9px 16px",
            color: NAVY, fontSize: 13, fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.6 : 1,
            boxShadow: "0 2px 8px rgba(15,31,92,0.06)",
          }}
        >
          <RefreshCw size={14} style={{ animation: loading ? "spin 1s linear infinite" : "none" }} />
          Refresh
        </button>
      </div>

      {error && (
        <div style={{
          background: "#fef2f2", border: "1px solid #fecaca",
          borderRadius: 12, padding: "12px 16px", marginBottom: 24,
          display: "flex", alignItems: "center", gap: 8,
          color: "#dc2626", fontSize: 13,
        }}>
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {/* Stats grid */}
      <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 28 }}>
        <StatCard icon={FileSpreadsheet} label="Total Files"    value={totalFiles}                   sub={`${fmtSize(totalSize)} total size`}   color={ACCENT}   loading={loading} />
        <StatCard icon={Database}        label="Total Records"  value={totalRows.toLocaleString()}   sub="rows across all files"               color={NAVY}     loading={loading} />
        <StatCard icon={Mail}            label="Download Leads" value={totalLeads}                   sub={`${downloadedLeads} downloaded`}      color="#7c3aed"  loading={loading} />
        <StatCard icon={TrendingUp}      label="Download Rate"  value={totalLeads ? `${Math.round((downloadedLeads / totalLeads) * 100)}%` : "—"} sub="leads who downloaded" color="#059669" loading={loading} />
      </div>

      {/* Main grid */}
      <div className="main-grid" style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 20 }}>

        {/* Recent Download Leads */}
        <div style={{ background: "#fff", borderRadius: 20, padding: 24, border: "1px solid #e8eeff", boxShadow: "0 2px 16px rgba(15,31,92,0.07)" }}>
          <SectionHead
            icon={Mail}
            title="Recent Download Leads"
            action="View All"
            onAction={scrollToAllLeads}
          />
          {loading ? (
            [...Array(5)].map((_, i) => (
              <div key={i} style={{ height: 52, background: "#f8faff", borderRadius: 10, marginBottom: 10, animation: "pulse 1.5s infinite" }} />
            ))
          ) : leads.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 0", color: "#94a3b8" }}>
              <Mail size={36} style={{ marginBottom: 8, opacity: 0.3 }} />
              <p style={{ fontSize: 13, fontWeight: 600 }}>No leads yet</p>
              <p style={{ fontSize: 12 }}>Download requests will appear here</p>
            </div>
          ) : (
            <div>
              {recentLeads.map((lead, i) => (
                <div key={lead.id} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "11px 0",
                  borderBottom: i < recentLeads.length - 1 ? "1px solid #f1f5f9" : "none",
                }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
                    background: `${ACCENT}15`, color: ACCENT,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 800, fontSize: 14,
                  }}>
                    {lead.name?.[0]?.toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ color: NAVY, fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 130 }}>
                        {lead.name}
                      </span>
                      <span style={{
                        fontSize: 10, fontWeight: 700, padding: "2px 6px", borderRadius: 20,
                        background: lead.downloadedAt ? "#dcfce7" : "#fef9c3",
                        color: lead.downloadedAt ? "#16a34a" : "#a16207",
                        flexShrink: 0,
                      }}>
                        {lead.downloadedAt ? "Downloaded" : "Pending"}
                      </span>
                    </div>
                    <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 2, display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 160 }}>{lead.email}</span>
                      <span style={{ opacity: 0.5 }}>·</span>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 100 }}>{lead.companyName}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ color: "#64748b", fontSize: 11, fontWeight: 600, maxWidth: 100, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {lead.sampleName}
                    </div>
                    <div style={{ color: "#94a3b8", fontSize: 10, marginTop: 2 }}>
                      {timeAgo(lead.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Uploaded Files */}
          <div style={{ background: "#fff", borderRadius: 20, padding: 24, border: "1px solid #e8eeff", boxShadow: "0 2px 16px rgba(15,31,92,0.07)" }}>
            <SectionHead icon={FileSpreadsheet} title="Uploaded Files" action="Upload +" onAction={() => navigate("/upload-samples")} />
            {loading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} style={{ height: 44, background: "#f8faff", borderRadius: 10, marginBottom: 8, animation: "pulse 1.5s infinite" }} />
              ))
            ) : recentSamples.length === 0 ? (
              <div style={{ textAlign: "center", padding: "30px 0", color: "#94a3b8" }}>
                <FileSpreadsheet size={30} style={{ marginBottom: 6, opacity: 0.3 }} />
                <p style={{ fontSize: 12, fontWeight: 600 }}>No files uploaded yet</p>
              </div>
            ) : (
              recentSamples.map((file, i) => {
                const isCSV = file.originalName?.match(/\.(csv|txt)$/i);
                return (
                  <div key={file.id} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "9px 0",
                    borderBottom: i < recentSamples.length - 1 ? "1px solid #f1f5f9" : "none",
                  }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                      background: isCSV ? "#e0f2fe" : "#e6f4ec",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: isCSV ? "#0369a1" : "#1d6f42",
                    }}>
                      {isCSV ? <FileText size={15} /> : <FileSpreadsheet size={15} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ color: NAVY, fontSize: 12, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {file.originalName}
                      </div>
                      <div style={{ color: "#94a3b8", fontSize: 10, marginTop: 1 }}>
                        {file.rowCount?.toLocaleString()} rows · {fmtSize(file.fileSize)}
                      </div>
                    </div>
                    <div style={{ color: "#94a3b8", fontSize: 10, flexShrink: 0 }}>
                      {timeAgo(file.createdAt)}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Lead Summary */}
          <div style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #1e3a8a 60%, ${ACCENT} 100%)`, borderRadius: 20, padding: 24, color: "#fff" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
              <TrendingUp size={16} />
              <h3 style={{ fontWeight: 800, fontSize: 14, margin: 0 }}>Lead Summary</h3>
            </div>
            {[
              { label: "Total Requests",  value: totalLeads,                       icon: Mail          },
              { label: "Downloaded",      value: downloadedLeads,                  icon: Download      },
              { label: "Pending",         value: totalLeads - downloadedLeads,     icon: Clock         },
              { label: "Files Available", value: totalFiles,                       icon: FileSpreadsheet },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "9px 0",
                borderBottom: label !== "Files Available" ? "1px solid rgba(255,255,255,0.1)" : "none",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Icon size={13} style={{ opacity: 0.7 }} />
                  <span style={{ fontSize: 12, opacity: 0.8 }}>{label}</span>
                </div>
                <span style={{ fontWeight: 800, fontSize: 15 }}>{loading ? "—" : value}</span>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* ── All Download Leads (always visible below, paginated only if >7) ── */}
      {!loading && leads.length > 0 && (
        <div
          ref={allLeadsRef}
          style={{
            background: "#fff", borderRadius: 20, padding: 24,
            border: "1px solid #e8eeff", boxShadow: "0 2px 16px rgba(15,31,92,0.07)",
            marginTop: 20,
          }}
        >
          <SectionHead icon={Users} title={`All Download Leads (${leads.length})`} />

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ background: "#f8faff" }}>
                  {["Name", "Email", "Company", "Address", "File Requested", "Status", "Date", ""].map((h, idx) => (
                    <th key={idx} style={{
                      padding: "10px 12px", textAlign: "left",
                      color: "#64748b", fontWeight: 700, fontSize: 11,
                      textTransform: "uppercase", letterSpacing: "0.06em",
                      borderBottom: "2px solid #e8eeff", whiteSpace: "nowrap",
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pagedLeads.map((lead, i) => (
                  <tr
                    key={lead.id}
                    style={{ background: i % 2 === 0 ? "#fff" : "#fafbff" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "#f0f6ff"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = i % 2 === 0 ? "#fff" : "#fafbff"; }}
                  >
                    <td style={{ padding: "10px 12px", color: NAVY, fontWeight: 700, whiteSpace: "nowrap" }}>{lead.name}</td>
                    <td style={{ padding: "10px 12px" }}>
                      <a href={`mailto:${lead.email}`} style={{ color: ACCENT, textDecoration: "none" }}>{lead.email}</a>
                    </td>
                    <td style={{ padding: "10px 12px", color: "#374151" }}>{lead.companyName}</td>
                    <td style={{ padding: "10px 12px", color: "#6b7280", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{lead.address}</td>
                    <td style={{ padding: "10px 12px" }}>
                      <span style={{ background: "#ede9fe", color: "#7c3aed", padding: "3px 8px", borderRadius: 8, fontWeight: 600, fontSize: 11 }}>{lead.sampleName}</span>
                    </td>
                    <td style={{ padding: "10px 12px" }}>
                      <span style={{
                        padding: "3px 10px", borderRadius: 20, fontWeight: 700, fontSize: 11,
                        background: lead.downloadedAt ? "#dcfce7" : "#fef9c3",
                        color: lead.downloadedAt ? "#16a34a" : "#a16207",
                      }}>
                        {lead.downloadedAt ? "✓ Downloaded" : "⏳ Pending"}
                      </span>
                    </td>
                    <td style={{ padding: "10px 12px", color: "#94a3b8", whiteSpace: "nowrap" }}>{fmtDate(lead.createdAt)}</td>
                    <td style={{ padding: "10px 12px" }}>
                      <button
                        onClick={() => setModalLead(lead)}
                        title="View details"
                        style={{
                          width: 30, height: 30, borderRadius: 8,
                          background: `${ACCENT}12`, border: `1px solid ${ACCENT}30`,
                          color: ACCENT, cursor: "pointer",
                          display: "inline-flex", alignItems: "center", justifyContent: "center",
                          transition: "all .15s",
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = ACCENT; e.currentTarget.style.color = "#fff"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = `${ACCENT}12`; e.currentTarget.style.color = ACCENT; }}
                      >
                        <Eye size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination — only shown when more than 7 leads */}
          {sortedLeads.length > LEADS_PER_PAGE && (
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              marginTop: 18, paddingTop: 16, borderTop: "1px solid #f1f5f9",
              flexWrap: "wrap", gap: 8,
            }}>
              <span style={{ color: "#94a3b8", fontSize: 11, fontWeight: 600 }}>
                Showing {(leadsPage - 1) * LEADS_PER_PAGE + 1}–{Math.min(leadsPage * LEADS_PER_PAGE, sortedLeads.length)} of <strong style={{ color: NAVY }}>{sortedLeads.length}</strong> leads
              </span>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <button
                  onClick={() => setLeadsPage(p => Math.max(1, p - 1))}
                  disabled={leadsPage === 1}
                  style={{
                    padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 700,
                    border: "1.5px solid #e0e7ff",
                    cursor: leadsPage === 1 ? "not-allowed" : "pointer",
                    background: leadsPage === 1 ? "#f8faff" : "#fff",
                    color: leadsPage === 1 ? "#c0cdf0" : NAVY,
                  }}
                >‹ Previous</button>

                {Array.from({ length: totalLeadsPages }, (_, idx) => idx + 1)
                  .filter(p => p === 1 || p === totalLeadsPages || Math.abs(p - leadsPage) <= 1)
                  .reduce((acc, p, i, arr) => {
                    if (i > 0 && p - arr[i - 1] > 1) acc.push("…");
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, idx) =>
                    p === "…" ? (
                      <span key={`e${idx}`} style={{ color: "#94a3b8", fontSize: 12, padding: "0 4px" }}>…</span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => setLeadsPage(p)}
                        style={{
                          width: 32, height: 32, borderRadius: 8, fontSize: 12, fontWeight: 700,
                          border: "1.5px solid",
                          borderColor: p === leadsPage ? ACCENT : "#e0e7ff",
                          background: p === leadsPage ? ACCENT : "#fff",
                          color: p === leadsPage ? "#fff" : NAVY,
                          cursor: "pointer",
                        }}
                      >{p}</button>
                    )
                  )}

                <button
                  onClick={() => setLeadsPage(p => Math.min(totalLeadsPages, p + 1))}
                  disabled={leadsPage === totalLeadsPages}
                  style={{
                    padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 700,
                    border: "1.5px solid #e0e7ff",
                    cursor: leadsPage === totalLeadsPages ? "not-allowed" : "pointer",
                    background: leadsPage === totalLeadsPages ? "#f8faff" : "#fff",
                    color: leadsPage === totalLeadsPages ? "#c0cdf0" : NAVY,
                  }}
                >Next ›</button>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}

/* ══════════════════════════════════════════
   USER DASHBOARD VIEW
══════════════════════════════════════════ */
function UserDashboard({ user, loading, error, samples, onRefresh }) {
  const navigate = useNavigate();

  const totalFiles    = samples.length;
  const totalRows     = samples.reduce((s, f) => s + (f.rowCount  || 0), 0);
  const totalSize     = samples.reduce((s, f) => s + (f.fileSize  || 0), 0);
  const recentSamples = [...samples].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const lastUpload    = recentSamples[0];

  /* quick-action cards */
  const quickActions = [
    {
      icon: FolderOpen, label: "My Projects",
      desc: "View and manage your uploaded files",
      path: "/my-projects",
      color: ACCENT, bg: `${ACCENT}12`, border: `${ACCENT}25`,
    },
  ];

  return (
    <div style={{ padding: "36px 32px", maxWidth: 1200, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 32, flexWrap: "wrap", gap: 12 }}>
        <div>
          {/* Greeting */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{
              width: 48, height: 48, borderRadius: "50%",
              background: `linear-gradient(135deg, ${ACCENT}, #60a5fa)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, fontWeight: 800, color: "#fff",
              border: "2px solid #bfdbfe",
            }}>
              {user?.firstName?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <h1 style={{ color: NAVY, fontWeight: 900, fontSize: 24, letterSpacing: "-0.02em", margin: 0 }}>
                  Welcome back, {user?.firstName || "User"} 👋
                </h1>
              </div>
              <p style={{ color: "#64748b", fontSize: 13, margin: "2px 0 0" }}>
                Here's a snapshot of your data activity.
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          style={{
            display: "flex", alignItems: "center", gap: 7,
            background: "#fff", border: "1.5px solid #dde6ff",
            borderRadius: 12, padding: "9px 16px",
            color: NAVY, fontSize: 13, fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.6 : 1,
            boxShadow: "0 2px 8px rgba(15,31,92,0.06)",
          }}
        >
          <RefreshCw size={14} style={{ animation: loading ? "spin 1s linear infinite" : "none" }} />
          Refresh
        </button>
      </div>

      {error && (
        <div style={{
          background: "#fef2f2", border: "1px solid #fecaca",
          borderRadius: 12, padding: "12px 16px", marginBottom: 24,
          display: "flex", alignItems: "center", gap: 8,
          color: "#dc2626", fontSize: 13,
        }}>
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {/* Stats — 3 personal cards */}
      <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18, marginBottom: 28 }}>
        <StatCard icon={FileSpreadsheet} label="My Files"     value={totalFiles}                  sub={`${fmtSize(totalSize)} total size`} color={ACCENT}   loading={loading} />
        <StatCard icon={Layers}          label="Total Rows"   value={totalRows.toLocaleString()}  sub="rows across all my files"          color={NAVY}     loading={loading} />
        <StatCard icon={HardDrive}       label="Storage Used" value={fmtSize(totalSize)}          sub={`${totalFiles} file${totalFiles !== 1 ? "s" : ""}`} color="#059669" loading={loading} />
      </div>

      {/* Main grid */}
      <div className="main-grid" style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 20 }}>

        {/* Recent Files */}
        <div style={{ background: "#fff", borderRadius: 20, padding: 24, border: "1px solid #e8eeff", boxShadow: "0 2px 16px rgba(15,31,92,0.07)" }}>
          <SectionHead icon={FileSpreadsheet} title="My Recent Files" action="View All" onAction={() => navigate("/my-projects")} />

          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} style={{ height: 52, background: "#f8faff", borderRadius: 10, marginBottom: 10, animation: "pulse 1.5s infinite" }} />
            ))
          ) : recentSamples.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 0", color: "#94a3b8" }}>
              <div style={{
                width: 64, height: 64, borderRadius: 16,
                background: "#f0f6ff", border: "2px dashed #bfdbfe",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 14px",
              }}>
                <Database size={26} color="#bfdbfe" />
              </div>
              <p style={{ fontSize: 13, fontWeight: 700, color: "#475569", margin: "0 0 6px" }}>No files yet</p>
              <p style={{ fontSize: 12, margin: 0 }}>Your uploaded files will appear here</p>
            </div>
          ) : (
            recentSamples.map((file, i) => {
              const isCSV = file.originalName?.match(/\.(csv|txt)$/i);
              return (
                <div key={file.id} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "11px 0",
                  borderBottom: i < recentSamples.length - 1 ? "1px solid #f1f5f9" : "none",
                }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 11, flexShrink: 0,
                    background: isCSV ? "#e0f2fe" : "#e6f4ec",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: isCSV ? "#0369a1" : "#1d6f42",
                    border: `1px solid ${isCSV ? "#bae6fd" : "#bbf7d0"}`,
                  }}>
                    {isCSV ? <FileText size={17} /> : <FileSpreadsheet size={17} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: NAVY, fontSize: 13, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {file.originalName}
                    </div>
                    <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 2, display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
                        <Layers size={10} /> {file.rowCount?.toLocaleString()} rows
                      </span>
                      <span style={{ opacity: 0.5 }}>·</span>
                      <span>{fmtSize(file.fileSize)}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ color: "#94a3b8", fontSize: 10 }}>{timeAgo(file.createdAt)}</div>
                    <div style={{
                      marginTop: 4, display: "inline-flex", alignItems: "center", gap: 3,
                      fontSize: 10, fontWeight: 600, padding: "2px 6px", borderRadius: 6,
                      background: "#dcfce7", color: "#16a34a",
                    }}>
                      <CheckCircle2 size={9} /> Uploaded
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Quick actions */}
          <div style={{ background: "#fff", borderRadius: 20, padding: 24, border: "1px solid #e8eeff", boxShadow: "0 2px 16px rgba(15,31,92,0.07)" }}>
            <SectionHead icon={BarChart2} title="Quick Actions" />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {quickActions.map(({ icon: Icon, label, desc, path, color, bg, border }) => (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "14px 16px", borderRadius: 14,
                    background: bg, border: `1.5px solid ${border}`,
                    cursor: "pointer", textAlign: "left",
                    transition: "all .18s", width: "100%",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = color; e.currentTarget.querySelector(".qa-label").style.color = "#fff"; e.currentTarget.querySelector(".qa-desc").style.color = "rgba(255,255,255,0.7)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = bg; e.currentTarget.querySelector(".qa-label").style.color = color; e.currentTarget.querySelector(".qa-desc").style.color = "#94a3b8"; }}
                >
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: `${color}20`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={18} color={color} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="qa-label" style={{ color, fontSize: 13, fontWeight: 700 }}>{label}</div>
                    <div className="qa-desc" style={{ color: "#94a3b8", fontSize: 11, marginTop: 1 }}>{desc}</div>
                  </div>
                  <ArrowRight size={14} color={color} />
                </button>
              ))}
            </div>
          </div>

          {/* Activity summary card */}
          <div style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #1e3a8a 60%, ${ACCENT} 100%)`, borderRadius: 20, padding: 24, color: "#fff" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <TrendingUp size={16} />
              <h3 style={{ fontWeight: 800, fontSize: 14, margin: 0 }}>My Activity</h3>
            </div>
            {[
              { label: "Files Uploaded",  value: loading ? "—" : totalFiles,                  icon: Upload },
              { label: "Total Data Rows", value: loading ? "—" : totalRows.toLocaleString(),  icon: Layers },
              { label: "Storage Used",    value: loading ? "—" : fmtSize(totalSize),          icon: HardDrive },
              { label: "Last Upload",     value: loading ? "—" : (lastUpload ? timeAgo(lastUpload.createdAt) : "Never"), icon: Clock },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "9px 0",
                borderBottom: label !== "Last Upload" ? "1px solid rgba(255,255,255,0.1)" : "none",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Icon size={13} style={{ opacity: 0.7 }} />
                  <span style={{ fontSize: 12, opacity: 0.8 }}>{label}</span>
                </div>
                <span style={{ fontWeight: 800, fontSize: 14 }}>{value}</span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN DASHBOARD (role router)
══════════════════════════════════════════ */
export default function Dashboard() {
  const [samples,  setSamples]  = useState([]);
  const [leads,    setLeads]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [refresh,  setRefresh]  = useState(0);

  /* ── Read user + role from storage ── */
  const user = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("user") ||
        sessionStorage.getItem("user") ||
        "{}"
      );
    } catch { return {}; }
  })();

  const role = (user?.role || "user").toLowerCase();   // "admin" | "user"

/* ── Fetch data based on role ── */
const fetchData = useCallback(async () => {
  const token = localStorage.getItem("token");
  if (!token) return;
  try {
    setLoading(true);
    setError("");

    if (role === "admin") {
      /* Admin: all samples + all leads */
      const [samplesRes, leadsRes] = await Promise.all([
        getAllSamplesAdmin(token),
        getDownloadLeads(token),
      ]);
      if (samplesRes.data.success) setSamples(samplesRes.data.data);
      if (leadsRes.data.success)   setLeads(leadsRes.data.data);
    } else {
      /* User: only their own samples */
      const samplesRes = await getMySamples(token);
      if (samplesRes.data.success) setSamples(samplesRes.data.data);
      setLeads([]);
    }
  } catch (err) {
    setError("Failed to load dashboard data.");
    console.error(err);
  } finally {
    setLoading(false);
  }
}, [role, refresh]);   // eslint-disable-line

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleRefresh = () => setRefresh(r => r + 1);

  return (
    <PageLayout>
      <div style={{ minHeight: "100vh", background: "#f0f4ff", fontFamily: "'Outfit','Segoe UI',sans-serif" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
          * { box-sizing: border-box; }
          @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
          @keyframes spin   { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
          @media(max-width:900px) {
            .stats-grid { grid-template-columns: repeat(2,1fr) !important; }
            .main-grid  { grid-template-columns: 1fr !important; }
          }
          @media(max-width:500px) {
            .stats-grid { grid-template-columns: 1fr !important; }
          }
        `}</style>

        {role === "admin" ? (
          <AdminDashboard
            user={user}
            loading={loading}
            error={error}
            samples={samples}
            leads={leads}
            onRefresh={handleRefresh}
          />
        ) : (
          <UserDashboard
            user={user}
            loading={loading}
            error={error}
            samples={samples}
            onRefresh={handleRefresh}
          />
        )}
      </div>
    </PageLayout>
  );
}