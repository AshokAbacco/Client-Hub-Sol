import { useState, useEffect, useCallback } from "react";
import {
  FileSpreadsheet, FileText, Database, Loader2, AlertTriangle,
  Search, RefreshCw, Eye, Trash2, Calendar, HardDrive,
  Layers, X, Download, BarChart2, ChevronLeft, ChevronRight,
  FolderOpen, Clock, BadgeCheck
} from "lucide-react";
// import axios from "axios";
import PageLayout from "../../Components/PageLayout";

const NAVY   = "#0f1f5c";
const ACCENT = "#1d4ed8";

// const API_BASE_URL = import.meta.env.VITE_API_URL;
import { getMySamples, getSampleData, deleteSample } from "../../api";

/* ── Helpers ───────────────────────────────────────────────── */
function fmtSize(bytes) {
  if (!bytes) return "—";
  if (bytes < 1024)           return `${bytes} B`;
  if (bytes < 1024 * 1024)   return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fmtDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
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
        const token = localStorage.getItem("token");
        const res = await getSampleData(sample.id, token);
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
        background: "#fff", borderRadius: 20, width: "100%", maxWidth: 900,
        maxHeight: "90vh", display: "flex", flexDirection: "column",
        boxShadow: "0 24px 64px rgba(37,99,235,0.18)",
        animation: "su 0.2s ease",
        fontFamily: "'DM Sans', sans-serif",
      }}>
        <style>{`@keyframes su{from{transform:translateY(16px);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>

        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "16px 24px", borderBottom: "1px solid #f1f5f9",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {sample.originalName?.match(/\.(csv|txt)$/i)
              ? <FileText size={20} color="#2563eb" />
              : <FileSpreadsheet size={20} color="#059669" />}
            <div>
              <h3 style={{ margin: 0, fontWeight: 800, color: "#0f172a", fontSize: 16 }}>
                {sample.originalName}
              </h3>
              <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>
                {sample.rowCount?.toLocaleString()} rows · {data?.headers?.length ?? "—"} columns
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{
            width: 32, height: 32, borderRadius: "50%", border: "none",
            background: "#f1f5f9", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <X size={15} color="#64748b" />
          </button>
        </div>

        {/* Search bar */}
        <div style={{ padding: "12px 24px", borderBottom: "1px solid #f8fafc" }}>
          <div style={{ position: "relative" }}>
            <Search size={13} color="#94a3b8" style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)" }} />
            <input
              value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search within data…"
              style={{
                width: "100%", padding: "8px 12px 8px 34px",
                border: "1.5px solid #e2e8f0", borderRadius: 10,
                fontSize: 13, outline: "none", fontFamily: "'DM Sans', sans-serif",
                background: "#f8fafc", boxSizing: "border-box",
              }}
            />
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto", flex: 1 }}>
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 0", gap: 10 }}>
              <Loader2 size={28} color="#2563eb" style={{ animation: "spin 1s linear infinite" }} />
              <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
              <p style={{ color: "#94a3b8", fontSize: 13 }}>Loading data…</p>
            </div>
          ) : error ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10, margin: 24, background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", borderRadius: 12, padding: "12px 16px", fontSize: 13 }}>
              <AlertTriangle size={15} /> {error}
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ background: "#f8fafc", position: "sticky", top: 0 }}>
                  {data?.headers?.map((h, i) => (
                    <th key={i} style={{
                      padding: "10px 16px", textAlign: "left",
                      fontWeight: 700, color: "#64748b",
                      borderBottom: "1px solid #e2e8f0", whiteSpace: "nowrap",
                      fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5,
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={data?.headers?.length ?? 1} style={{ textAlign: "center", padding: "40px 0", color: "#94a3b8" }}>
                      No matching rows
                    </td>
                  </tr>
                ) : (
                  pageRows.map((row, ri) => (
                    <tr key={ri} style={{ background: ri % 2 === 0 ? "#fff" : "#f8fafc" }}>
                      {data.headers.map((_, ci) => (
                        <td key={ci} style={{
                          padding: "10px 16px", color: "#334155",
                          whiteSpace: "nowrap", maxWidth: 200,
                          overflow: "hidden", textOverflow: "ellipsis",
                          borderBottom: "1px solid #f1f5f9",
                        }}>
                          {String(row[ci] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {data && filtered.length > PAGE_SIZE && (
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "12px 24px", background: "#f8fafc",
            borderTop: "1px solid #f1f5f9", fontSize: 12,
          }}>
            <span style={{ color: "#94a3b8" }}>
              {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} rows
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #e2e8f0", background: "#fff", color: "#64748b", cursor: page === 1 ? "not-allowed" : "pointer", opacity: page === 1 ? 0.4 : 1 }}>
                Prev
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const s = Math.max(1, Math.min(page - 2, totalPages - 4)); const pg = s + i;
                return (
                  <button key={pg} onClick={() => setPage(pg)}
                    style={{
                      padding: "4px 10px", borderRadius: 6, border: "none",
                      background: pg === page ? ACCENT : "transparent",
                      color: pg === page ? "#fff" : "#64748b",
                      fontWeight: pg === page ? 700 : 400, cursor: "pointer", fontSize: 12,
                    }}>
                    {pg}
                  </button>
                );
              })}
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #e2e8f0", background: "#fff", color: "#64748b", cursor: page === totalPages ? "not-allowed" : "pointer", opacity: page === totalPages ? 0.4 : 1 }}>
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Delete Confirm Modal ───────────────────────────────────── */
function DeleteConfirmModal({ sample, onConfirm, onCancel, deleting }) {
  return (
    <div onClick={onCancel} style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "rgba(15,23,42,0.4)", backdropFilter: "blur(5px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        background: "#fff", borderRadius: 18, width: "100%", maxWidth: 400,
        padding: "28px 28px 24px", boxShadow: "0 20px 56px rgba(0,0,0,0.15)",
        fontFamily: "'DM Sans', sans-serif", animation: "su 0.2s ease",
      }}>
        <style>{`@keyframes su{from{transform:translateY(12px);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>
        <div style={{
          width: 48, height: 48, borderRadius: 12, background: "#fef2f2",
          display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16,
        }}>
          <Trash2 size={22} color="#dc2626" />
        </div>
        <h3 style={{ margin: "0 0 8px", fontWeight: 800, color: "#0f172a", fontSize: 17 }}>
          Delete File?
        </h3>
        <p style={{ margin: "0 0 20px", color: "#64748b", fontSize: 13, lineHeight: 1.55 }}>
          Are you sure you want to delete <strong>{sample.originalName}</strong>? This action cannot be undone.
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onCancel} style={{
            flex: 1, padding: "10px 0", borderRadius: 10, border: "1.5px solid #e2e8f0",
            background: "#f8fafc", color: "#475569", fontWeight: 700, fontSize: 13,
            cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
          }}>
            Cancel
          </button>
          <button onClick={onConfirm} disabled={deleting} style={{
            flex: 1, padding: "10px 0", borderRadius: 10, border: "none",
            background: deleting ? "#fca5a5" : "#dc2626",
            color: "#fff", fontWeight: 700, fontSize: 13,
            cursor: deleting ? "not-allowed" : "pointer",
            fontFamily: "'DM Sans', sans-serif",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          }}>
            {deleting
              ? <><Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Deleting…</>
              : <><Trash2 size={14} /> Delete</>}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────── */
export default function MyProjects() {
  const [samples,      setSamples]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [search,       setSearch]       = useState("");
  const [previewItem,  setPreviewItem]  = useState(null);
  const [deleteItem,   setDeleteItem]   = useState(null);
  const [deleting,     setDeleting]     = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [currentPage,  setCurrentPage]  = useState(1);
  const PAGE_SIZE = 15;

  /* ── Fetch the logged-in user's own samples ── */
  const fetchSamples = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) { setError("Please log in to view your projects."); setLoading(false); return; }
    try {
      setLoading(true);
      setError("");
      const res = await getMySamples(token);

      if (res.data.success) setSamples(res.data.data);
      else setError(res.data.message || "Failed to load samples");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to connect to server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSamples(); }, [fetchSamples]);

  /* ── Delete ── */
  const handleDelete = async () => {
    if (!deleteItem) return;
    const token = localStorage.getItem("token");
    try {
      setDeleting(true);
      await deleteSample(deleteItem.id, token);
      setSamples((prev) => prev.filter((s) => s.id !== deleteItem.id));
      setDeleteItem(null);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  /* ── Download ── */
  const handleDownload = async (item) => {
    const ext = item.originalName?.split(".").pop()?.toLowerCase() ?? "";
    const token = localStorage.getItem("token");
    try {
      setDownloadingId(item.id);
      const res = await getSampleData(item.id, token);
      if (!res.data.success) throw new Error(res.data.message || "Failed to load data");
      const { headers, rows } = res.data.data;

      if (ext === "xlsx" || ext === "xls") {
        /* ── Excel download ── */
        const XLSX = await import("xlsx");
        const ws   = XLSX.utils.aoa_to_sheet([headers, ...rows]);
        const wb   = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
        XLSX.writeFile(wb, item.originalName);
      } else {
        /* ── CSV / TXT download ── */
        const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const csvContent = [headers, ...rows]
          .map((row) => row.map(escape).join(","))
          .join("\n");
        const mimeType = ext === "txt" ? "text/plain" : "text/csv";
        const blob = new Blob([csvContent], { type: mimeType });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement("a");
        a.href     = url;
        a.download = item.originalName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      alert(err.message || "Download failed");
    } finally {
      setDownloadingId(null);
    }
  };

  /* ── Stats ── */
  const totalFiles = samples.length;
  const totalRows  = samples.reduce((a, s) => a + (s.rowCount || 0), 0);
  const totalSize  = samples.reduce((a, s) => a + (s.fileSize || 0), 0);

  /* ── Filter ── */
  const filtered = samples.filter((s) =>
    s.originalName?.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage    = Math.min(currentPage, totalPages);
  const pageItems   = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <PageLayout>
      <div style={{
        minHeight: "100vh", background: "#f0f6ff",
        fontFamily: "'DM Sans', sans-serif", padding: "32px 36px",
      }}>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

        {/* ── Modals ── */}
        {previewItem && (
          <DataPreviewModal sample={previewItem} onClose={() => setPreviewItem(null)} />
        )}
        {deleteItem && (
          <DeleteConfirmModal
            sample={deleteItem}
            onConfirm={handleDelete}
            onCancel={() => setDeleteItem(null)}
            deleting={deleting}
          />
        )}

        {/* ── Page Header ── */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 14, marginBottom: 28 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 11,
                background: "linear-gradient(135deg,#1e3a8a,#2563eb)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <FolderOpen size={19} color="#fff" />
              </div>
              <h1 style={{ margin: 0, color: "#0f172a", fontSize: 23, fontWeight: 800, letterSpacing: -0.4 }}>
                My Projects
              </h1>
            </div>
            <p style={{ margin: 0, color: "#64748b", fontSize: 13 }}>
              Your uploaded data files — view, explore, and manage them here
            </p>
          </div>
        </div>

        {/* ── Stats Row ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
          {[
            { label: "My Files",    value: loading ? "—" : totalFiles,                   icon: Database,      color: "#2563eb", bg: "#eff6ff" },
            { label: "Total Contacts",  value: loading ? "—" : totalRows.toLocaleString(),   icon: BarChart2,     color: "#7c3aed", bg: "#f5f3ff" },
            { label: "Total Size",  value: loading ? "—" : fmtSize(totalSize),           icon: HardDrive,     color: "#059669", bg: "#f0fdf4" },
          ].map((s) => (
            <div key={s.label} style={{
              background: "#fff", borderRadius: 18, border: "1.5px solid #dbeafe",
              boxShadow: "0 1px 8px #2563eb08", padding: "18px 22px",
              display: "flex", alignItems: "center", gap: 16,
            }}>
              <div style={{
                width: 48, height: 48, borderRadius: 13,
                background: s.bg, display: "flex", alignItems: "center",
                justifyContent: "center", flexShrink: 0,
              }}>
                <s.icon size={22} color={s.color} />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 26, fontWeight: 900, color: "#0f172a", lineHeight: 1.1 }}>
                  {s.value}
                </p>
                <p style={{ margin: 0, fontSize: 12, color: "#94a3b8", fontWeight: 600, marginTop: 2 }}>
                  {s.label}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Search + Refresh ── */}
        <div style={{
          background: "#fff", border: "1.5px solid #dbeafe",
          borderRadius: 14, padding: "13px 16px",
          display: "flex", alignItems: "center", gap: 12,
          marginBottom: 18, boxShadow: "0 1px 6px #2563eb08",
          flexWrap: "wrap",
        }}>
          <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
            <Search size={15} color="#94a3b8" style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
            <input
              type="text" placeholder="Search files by name…"
              value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              style={{
                width: "100%", padding: "9px 12px 9px 34px",
                background: "#f8fafc", border: "1.5px solid #e2e8f0",
                borderRadius: 9, fontSize: 13, color: "#1e293b",
                fontFamily: "'DM Sans', sans-serif", outline: "none", boxSizing: "border-box",
              }}
            />
          </div>
          <div style={{
            background: "#eff6ff", border: "1px solid #bfdbfe", color: "#1d4ed8",
            fontSize: 12, fontWeight: 700, padding: "5px 13px", borderRadius: 20,
            display: "flex", alignItems: "center", gap: 5,
          }}>
            <BadgeCheck size={13} /> {filtered.length} file{filtered.length !== 1 ? "s" : ""}
          </div>
          <button onClick={fetchSamples} style={{
            display: "flex", alignItems: "center", gap: 6,
            background: "#f8fafc", border: "1.5px solid #e2e8f0",
            color: "#475569", padding: "9px 14px", borderRadius: 9,
            fontSize: 13, fontWeight: 600, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
          }}>
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        {/* ── Content ── */}
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 0", gap: 14 }}>
            <Loader2 size={34} color="#2563eb" style={{ animation: "spin 1s linear infinite" }} />
            <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
            <p style={{ color: "#94a3b8", fontSize: 14, margin: 0 }}>Loading your files…</p>
          </div>
        ) : error ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#fef2f2", border: "1.5px solid #fecaca", color: "#dc2626", borderRadius: 14, padding: "16px 22px", fontSize: 14 }}>
            <AlertTriangle size={18} /> {error}
            <button onClick={fetchSamples} style={{ marginLeft: "auto", fontSize: 12, color: "#2563eb", background: "none", border: "none", cursor: "pointer", fontWeight: 700 }}>Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            padding: "80px 0", gap: 14, textAlign: "center",
          }}>
            <div style={{
              width: 72, height: 72, borderRadius: 20,
              background: "#eff6ff", border: "2px dashed #bfdbfe",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Database size={32} color="#bfdbfe" />
            </div>
            <div>
              <p style={{ margin: "0 0 6px", fontWeight: 700, color: "#475569", fontSize: 15 }}>
                {search ? "No files match your search" : "No files uploaded yet"}
              </p>
              <p style={{ margin: 0, color: "#94a3b8", fontSize: 13 }}>
                {search ? "Try a different keyword." : "Upload your first data file to get started."}
              </p>
            </div>
          </div>
        ) : (
          /* ── File Table ── */
          <div style={{
            background: "#fff", border: "1.5px solid #dbeafe",
            borderRadius: 16, overflow: "hidden",
            boxShadow: "0 2px 12px #2563eb0a",
          }}>
            {/* Table header */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "2.4fr 0.9fr 0.9fr 0.9fr 1.4fr 170px",
              padding: "11px 22px",
              background: "#f8fafc", borderBottom: "1.5px solid #e2e8f0",
            }}>
              {["File Name", "Contacts", "Columns", "Size", "Uploaded", "Actions"].map((h) => (
                <div key={h} style={{ color: "#94a3b8", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.7 }}>
                  {h}
                </div>
              ))}
            </div>

            {/* Table rows */}
            <div>
              {pageItems.map((item, idx) => {
                const isCSV = item.originalName?.match(/\.(csv|txt)$/i);
                return (
                  <div
                    key={item.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "2.4fr 0.9fr 0.9fr 0.9fr 1.4fr 170px",
                      padding: "14px 22px",
                      borderBottom: idx < pageItems.length - 1 ? "1px solid #f1f5f9" : "none",
                      alignItems: "center",
                      transition: "background 0.12s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#f8fafc")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    {/* File name */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                        background: isCSV ? "#eff6ff" : "#f0fdf4",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        border: `1px solid ${isCSV ? "#bfdbfe" : "#bbf7d0"}`,
                      }}>
                        {isCSV
                          ? <FileText size={18} color="#2563eb" />
                          : <FileSpreadsheet size={18} color="#059669" />}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{
                          color: "#0f172a", fontWeight: 700, fontSize: 14,
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        }}>
                          {item.originalName}
                        </div>
                        <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 2 }}>
                          {isCSV ? "CSV / Text" : "Excel Spreadsheet"}
                        </div>
                      </div>
                    </div>

                    {/* Rows */}
                    <div style={{ display: "flex", alignItems: "center", gap: 5, color: "#475569", fontSize: 13, fontWeight: 600 }}>
                      <Layers size={13} color="#94a3b8" />
                      {item.rowCount?.toLocaleString() ?? "—"}
                    </div>

                    {/* Columns */}
                    <div style={{ color: "#475569", fontSize: 13, fontWeight: 600 }}>
                      {item.colCount ?? "—"}
                    </div>

                    {/* Size */}
                    <div style={{ display: "flex", alignItems: "center", gap: 5, color: "#94a3b8", fontSize: 13 }}>
                      <HardDrive size={12} color="#cbd5e1" />
                      {fmtSize(item.fileSize)}
                    </div>

                    {/* Date */}
                    <div style={{ display: "flex", alignItems: "center", gap: 5, color: "#94a3b8", fontSize: 12.5 }}>
                      <Calendar size={12} color="#cbd5e1" />
                      {fmtDate(item.createdAt)}
                    </div>

                    {/* Actions */}
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      {/* View */}
                      <button
                        onClick={() => setPreviewItem(item)}
                        title="Preview data"
                        style={{
                          display: "inline-flex", alignItems: "center", gap: 5,
                          background: "#eff6ff", border: "1.5px solid #bfdbfe",
                          color: "#2563eb", fontSize: 12, fontWeight: 700,
                          padding: "7px 11px", borderRadius: 8, cursor: "pointer",
                          fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s",
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "#2563eb"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#2563eb"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "#eff6ff"; e.currentTarget.style.color = "#2563eb"; e.currentTarget.style.borderColor = "#bfdbfe"; }}
                      >
                        <Eye size={13} /> View
                      </button>

                      {/* Download — format matches original file type */}
                      <button
                        onClick={() => handleDownload(item)}
                        disabled={downloadingId === item.id}
                        title={`Download as ${item.originalName?.split(".").pop()?.toUpperCase()}`}
                        style={{
                          display: "inline-flex", alignItems: "center", justifyContent: "center",
                          width: 32, height: 32,
                          background: downloadingId === item.id ? "#f0fdf4" : "#f0fdf4",
                          border: "1.5px solid #bbf7d0",
                          color: "#059669", borderRadius: 8, cursor: downloadingId === item.id ? "not-allowed" : "pointer",
                          transition: "all 0.15s", opacity: downloadingId === item.id ? 0.6 : 1,
                        }}
                        onMouseEnter={(e) => { if (downloadingId !== item.id) { e.currentTarget.style.background = "#059669"; e.currentTarget.style.color = "#fff"; } }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "#f0fdf4"; e.currentTarget.style.color = "#059669"; }}
                      >
                        {downloadingId === item.id
                          ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} />
                          : <Download size={13} />}
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => setDeleteItem(item)}
                        title="Delete file"
                        style={{
                          display: "inline-flex", alignItems: "center", justifyContent: "center",
                          width: 32, height: 32,
                          background: "#fff5f5", border: "1.5px solid #fecaca",
                          color: "#dc2626", borderRadius: 8, cursor: "pointer",
                          transition: "all 0.15s",
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "#dc2626"; e.currentTarget.style.color = "#fff"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "#fff5f5"; e.currentTarget.style.color = "#dc2626"; }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginTop: 18, flexWrap: "wrap", gap: 12,
          }}>
            {/* Left: row count info */}
            <div style={{ color: "#94a3b8", fontSize: 12.5 }}>
              Showing{" "}
              <span style={{ color: "#475569", fontWeight: 700 }}>
                {Math.min((safePage - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(safePage * PAGE_SIZE, filtered.length)}
              </span>{" "}
              of{" "}
              <span style={{ color: "#475569", fontWeight: 700 }}>{filtered.length}</span>{" "}
              files
            </div>

            {/* Right: pagination controls */}
            {totalPages > 1 && (
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                {/* Previous */}
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 4,
                    padding: "7px 13px", borderRadius: 9,
                    border: "1.5px solid #e2e8f0", background: "#fff",
                    color: safePage === 1 ? "#cbd5e1" : "#475569",
                    fontSize: 12.5, fontWeight: 600, cursor: safePage === 1 ? "not-allowed" : "pointer",
                    fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s",
                  }}
                >
                  <ChevronLeft size={14} /> Previous
                </button>

                {/* Sliding 3-page window + dots */}
                {(() => {
                  const winStart = Math.max(1, Math.min(safePage - 1, totalPages - 2));
                  const winEnd   = Math.min(winStart + 2, totalPages);
                  const showDots = winEnd < totalPages;
                  const btnStyle = (isActive) => ({
                    width: 34, height: 34, borderRadius: 9,
                    border: isActive ? "none" : "1.5px solid #e2e8f0",
                    background: isActive ? ACCENT : "#fff",
                    color: isActive ? "#fff" : "#475569",
                    fontSize: 12.5, fontWeight: isActive ? 800 : 500,
                    cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                    transition: "all 0.15s",
                    boxShadow: isActive ? "0 2px 8px #2563eb33" : "none",
                  });
                  const nodes = [];
                  for (let pg = winStart; pg <= winEnd; pg++) {
                    nodes.push(
                      <button key={pg} onClick={() => setCurrentPage(pg)} style={btnStyle(pg === safePage)}>
                        {pg}
                      </button>
                    );
                  }
                  if (showDots) {
                    nodes.push(
                      <span key="dots" style={{ color: "#94a3b8", fontSize: 14, padding: "0 2px", userSelect: "none", lineHeight: "34px" }}>
                        ..
                      </span>
                    );
                  }
                  return nodes;
                })()}

                {/* Next */}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 4,
                    padding: "7px 13px", borderRadius: 9,
                    border: "1.5px solid #e2e8f0", background: "#fff",
                    color: safePage === totalPages ? "#cbd5e1" : "#475569",
                    fontSize: 12.5, fontWeight: 600, cursor: safePage === totalPages ? "not-allowed" : "pointer",
                    fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s",
                  }}
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </PageLayout>
  );
}