import { useState, useRef, useCallback, useEffect } from "react";
import * as XLSX from "xlsx";
import Papa from "papaparse";
import {
  Upload, FileSpreadsheet, FileText, FilePen, AlertTriangle,
  CheckCircle2, Loader2, Lightbulb, Lock, Zap,
  History, Trash2, Eye, X, Globe,
} from "lucide-react";
import PageLayout from "../../Components/PageLayout";

const NAVY   = "#0f1f5c";
const ACCENT = "#1d4ed8";
const LIGHT  = "#f0f4ff";

import { getSampleDataPublic, getMySamples, deleteSample, uploadSample } from "../../api";

// ─── Website options ──────────────────────────────────────────────────────────
const WEBSITE_OPTIONS = [
  { value: "ibsoln",            label: "ibsoln.com",            color: "#1d4ed8", bg: "#eff6ff", border: "#bfdbfe" },
  { value: "clienthub",         label: "clienthubsolutions.com", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  { value: "worldconnectleads", label: "worldconnectleads.com",  color: "#0369a1", bg: "#f0f9ff", border: "#bae6fd" },
];

/* ─── Data Preview Modal ──────────────────────────────────── */
function DataPreviewModal({ sample, onClose }) {
  const [loading, setLoading] = useState(true);
  const [data, setData]       = useState(null);
  const [error, setError]     = useState("");
  const [search, setSearch]   = useState("");
  const [page, setPage]       = useState(1);
  const PAGE_SIZE = 10;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getSampleDataPublic(sample.id);
        if (res.data.success) setData(res.data.data);
        else setError(res.data.message || "Failed to load data");
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [sample.id]);

  const filtered = data
    ? data.rows.filter((row) =>
        row.some((cell) => String(cell ?? "").toLowerCase().includes(search.toLowerCase()))
      )
    : [];

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(10,20,60,0.6)", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-7xl max-h-[90vh] flex flex-col overflow-hidden"
        style={{ animation: "fadeUp .25s ease both" }}
      >
        {/* modal header */}
        <div
          className="px-6 py-4 flex items-center justify-between flex-shrink-0"
          style={{ background: `linear-gradient(90deg, ${NAVY} 0%, ${ACCENT} 100%)` }}
        >
          <div className="flex items-center gap-3">
            <FileSpreadsheet size={20} className="text-white" />
            <div>
              <p className="text-white font-bold text-sm">{sample.originalName}</p>
              <p className="text-blue-200 text-xs">
                {sample.rowCount} rows · {sample.colCount} cols ·{" "}
                {new Date(sample.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition rounded-lg p-1 hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        {/* search bar */}
        {data && (
          <div className="px-6 py-3 border-b border-gray-100 flex-shrink-0">
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search all records…"
              className="w-full border border-blue-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 text-gray-700"
            />
          </div>
        )}

        {/* body */}
        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
              <Loader2 size={32} className="text-blue-500 animate-spin" />
              <p className="text-sm text-blue-600 font-semibold">Loading data…</p>
            </div>
          ) : error ? (
            <div className="flex items-center gap-2 m-6 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
              <AlertTriangle size={16} /> {error}
            </div>
          ) : (
            <table className="min-w-full text-xs">
              <thead>
                <tr style={{ background: LIGHT }} className="sticky top-0 z-10">
                  <th className="px-3 py-3 text-center text-[10px] font-bold text-gray-400 uppercase tracking-wider w-10">#</th>
                  {data.headers.map((h, i) => (
                    <th key={i} className="px-4 py-3 text-left text-[10px] font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                      {h || `Col ${i + 1}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={data.headers.length + 1} className="text-center py-10 text-gray-400">No matching records</td>
                  </tr>
                ) : (
                  paginated.map((row, ri) => (
                    <tr key={ri} className="hover:bg-blue-50/50 transition-colors">
                      <td className="px-3 py-2.5 text-center text-xs text-gray-300 font-mono">
                        {(page - 1) * PAGE_SIZE + ri + 1}
                      </td>
                      {data.headers.map((_, ci) => (
                        <td key={ci} className="px-4 py-2.5 text-gray-700 whitespace-nowrap max-w-[200px] truncate">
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

        {/* pagination footer */}
        {data && filtered.length > PAGE_SIZE && (
          <div className="flex items-center justify-between gap-3 px-6 py-3 bg-gray-50 border-t border-gray-100 flex-shrink-0">
            <p className="text-xs text-gray-400">
              Showing <b>{Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}</b>–
              <b>{Math.min(page * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b>
              {search && <> (filtered from <b>{data.rows.length}</b>)</>}
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1 rounded text-xs text-gray-500 hover:bg-blue-100 disabled:opacity-30 transition">Prev</button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const start = Math.max(1, Math.min(page - 2, totalPages - 4));
                const p = start + i;
                return (
                  <button key={p} onClick={() => setPage(p)}
                    className="px-3 py-1 rounded text-xs font-semibold transition"
                    style={p === page ? { background: ACCENT, color: "#fff" } : { color: "#6b7280" }}
                  >{p}</button>
                );
              })}
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1 rounded text-xs text-gray-500 hover:bg-blue-100 disabled:opacity-30 transition">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Website Selector ───────────────────────────────────────── */
function WebsiteSelector({ value, onChange }) {
  return (
    <div>
      <h2 className="text-base font-extrabold text-gray-800 mb-1 flex items-center gap-2">
        <span
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-black"
          style={{ background: ACCENT }}
        >
          <Globe size={14} />
        </span>
        Select Website
      </h2>
      <p className="text-xs text-gray-400 ml-9 mb-3">
        Choose which site this file will appear on
      </p>

      <div className="grid grid-cols-1 gap-2.5">
        {WEBSITE_OPTIONS.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all cursor-pointer"
              style={{
                borderColor:       isSelected ? opt.color      : "#e2e8f0",
                background:        isSelected ? opt.bg         : "#fff",
                boxShadow:         isSelected ? `0 0 0 3px ${opt.color}22` : "none",
              }}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: opt.bg, border: `1.5px solid ${opt.border}` }}
              >
                <Globe size={15} style={{ color: opt.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className="text-sm font-bold truncate"
                  style={{ color: isSelected ? opt.color : "#374151" }}
                >
                  {opt.label}
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  {opt.value === "ibsoln"            && "IBS main portal"}
                  {opt.value === "clienthub"         && "Client Hub Solutions portal"}
                  {opt.value === "worldconnectleads" && "World Connect Leads portal"}
                </p>
              </div>
              {/* Radio indicator */}
              <div
                className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                style={{ borderColor: isSelected ? opt.color : "#cbd5e1" }}
              >
                {isSelected && (
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ background: opt.color }}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Upload Zone ────────────────────────────────────────────── */
function UploadZone({
  parsed, setParsed, uploading, success, uploadErr, setUploadErr,
  dragging, setDragging, parsing, setParsing, fileError, setFileError,
  onUpload, uploadLabel, successMessage,
  website, onWebsiteChange,
  children
}) {
  const inputRef = useRef();

  const processFile = useCallback((file) => {
    setFileError("");
    setParsed(null);
    setUploadErr("");
    if (!file) return;

    const ext = file.name.split(".").pop().toLowerCase();
    if (!["csv", "txt", "xlsx", "xls"].includes(ext)) {
      setFileError(`Unsupported format ".${ext}". Please upload CSV, TXT, XLSX, or XLS.`);
      return;
    }
    setParsing(true);

    if (ext === "xlsx" || ext === "xls") {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const wb  = XLSX.read(e.target.result, { type: "array" });
          const ws  = wb.Sheets[wb.SheetNames[0]];
          const raw = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
          if (raw.length < 2) { setFileError("Sheet appears empty."); setParsing(false); return; }
          setParsed({ headers: raw[0].map(String), rows: raw.slice(1), filename: file.name, file });
        } catch {
          setFileError("Could not parse Excel file.");
        }
        setParsing(false);
      };
      reader.readAsArrayBuffer(file);
    } else {
      Papa.parse(file, {
        skipEmptyLines: true,
        complete: ({ data }) => {
          if (data.length < 2) { setFileError("File appears empty."); setParsing(false); return; }
          setParsed({ headers: data[0].map(String), rows: data.slice(1), filename: file.name, file });
          setParsing(false);
        },
        error: () => { setFileError("Could not parse file."); setParsing(false); },
      });
    }
  }, [setFileError, setParsed, setUploadErr, setParsing]);

  const onDragOver  = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = ()  => setDragging(false);
  const onDrop      = (e) => { e.preventDefault(); setDragging(false); processFile(e.dataTransfer.files[0]); };
  const previewRows = parsed?.rows.slice(0, 5) ?? [];

  // Find selected website label for the success/upload button display
  const selectedSite = WEBSITE_OPTIONS.find((o) => o.value === website);

  return (
    <div className="space-y-6">
      {/* success banner */}
      {success && (
        <div
          className="bg-green-50 border border-green-200 text-green-700 rounded-2xl px-5 py-4 flex items-center gap-3 shadow-sm"
          style={{ animation: "fadeUp .3s ease both" }}
        >
          <CheckCircle2 size={22} className="text-green-500 flex-shrink-0" />
          <div>
            <p className="font-bold text-sm">File uploaded successfully!</p>
            <p className="text-xs text-green-600 mt-0.5">{successMessage}</p>
          </div>
        </div>
      )}

      {children}

      {/* Step 1: Website selector */}
      <WebsiteSelector value={website} onChange={onWebsiteChange} />

      {/* Step 2: drop zone */}
      <div>
        <h2 className="text-base font-extrabold text-gray-800 mb-1 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-black"
            style={{ background: ACCENT }}>2</span>
          Choose Your File
        </h2>
        <p className="text-xs text-gray-400 ml-9 mb-3">Drag & drop or click to browse</p>

        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className="relative cursor-pointer rounded-2xl border-2 transition-all duration-300 select-none"
          style={{
            borderColor: dragging ? ACCENT : "#c7d7f7",
            borderStyle: "dashed",
            background:  dragging ? "#dbeafe" : "#f8faff",
            boxShadow:   dragging ? `0 0 0 4px ${ACCENT}22` : "none",
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.txt,.xlsx,.xls"
            className="hidden"
            onChange={(e) => processFile(e.target.files[0])}
          />
          <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
            {parsing ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-blue-600 font-semibold">Parsing file…</p>
              </div>
            ) : (
              <>
                <div
                  className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5 shadow-md"
                  style={{ background: `linear-gradient(135deg, ${NAVY} 0%, ${ACCENT} 100%)` }}
                >
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <h3 className="text-xl font-extrabold text-gray-800 mb-1">Drop your file here</h3>
                <p className="text-gray-500 text-sm mb-5">or click to browse from your computer</p>
                <div className="flex flex-wrap justify-center gap-2 mb-6">
                  {[
                    { ext: "XLSX", color: "#1d6f42", bg: "#e6f4ec", Icon: FileSpreadsheet },
                    { ext: "XLS",  color: "#1d6f42", bg: "#e6f4ec", Icon: FileSpreadsheet },
                    { ext: "CSV",  color: "#0369a1", bg: "#e0f2fe", Icon: FileText },
                    { ext: "TXT",  color: "#7c3aed", bg: "#ede9fe", Icon: FilePen },
                  ].map(({ ext, color, bg, Icon }) => (
                    <span
                      key={ext}
                      className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg border"
                      style={{ color, background: bg, borderColor: color + "40" }}
                    >
                      <Icon size={13} /> .{ext}
                    </span>
                  ))}
                </div>
                <button
                  className="text-sm font-bold text-white px-6 py-2.5 rounded-xl shadow-md hover:scale-105 transition-transform"
                  style={{ background: `linear-gradient(90deg, ${NAVY}, ${ACCENT})` }}
                >
                  Choose File
                </button>
                <p className="text-xs text-gray-400 mt-4">Max file size: 50 MB</p>
              </>
            )}
          </div>

          {fileError && (
            <div className="mx-6 mb-5 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
              <AlertTriangle size={16} /> {fileError}
            </div>
          )}
        </div>
      </div>

      {/* Step 3: preview + upload */}
      {parsed && (
        <div style={{ animation: "fadeUp .35s ease both" }}>
          <h2 className="text-base font-extrabold text-gray-800 mb-1 flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-black"
              style={{ background: ACCENT }}>3</span>
            Confirm & Upload
          </h2>
          <p className="text-xs text-gray-400 ml-9 mb-3">Review the preview, then click Upload</p>

          {/* Website badge reminder */}
          {selectedSite && (
            <div
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border mb-4 text-sm font-semibold"
              style={{ background: selectedSite.bg, borderColor: selectedSite.border, color: selectedSite.color }}
            >
              <Globe size={14} />
              Will be visible on: <strong>{selectedSite.label}</strong>
            </div>
          )}

          <div className="rounded-2xl overflow-hidden border border-blue-100 shadow-sm mt-2">
            <div
              style={{ background: `linear-gradient(90deg, ${NAVY} 0%, ${ACCENT} 100%)` }}
              className="px-5 py-3 flex items-center gap-2"
            >
              <FileSpreadsheet size={18} className="text-white" />
              <span className="text-white font-bold text-sm">Preview (first 5 rows)</span>
              <span className="ml-auto text-blue-200 text-xs">
                {parsed.rows.length} total rows · {parsed.headers.length} columns
              </span>
            </div>
            <div className="overflow-x-auto max-h-48">
              <table className="min-w-full text-xs">
                <thead>
                  <tr style={{ background: LIGHT }}>
                    {parsed.headers.map((h, i) => (
                      <th key={i} className="px-4 py-2 text-left font-bold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                        {h || `Col ${i + 1}`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {previewRows.map((row, ri) => (
                    <tr key={ri} className="hover:bg-blue-50/40">
                      {parsed.headers.map((_, ci) => (
                        <td key={ci} className="px-4 py-2 text-gray-600 whitespace-nowrap max-w-[180px] truncate">
                          {String(row[ci] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {uploadErr && (
            <div className="mt-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
              <AlertTriangle size={16} /> {uploadErr}
            </div>
          )}

          <button
            onClick={onUpload}
            disabled={uploading}
            className="mt-4 w-full flex items-center justify-center gap-3 py-3.5 rounded-xl text-white font-bold text-sm shadow-lg hover:scale-[1.01] transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
            style={{ background: `linear-gradient(90deg, ${NAVY}, ${ACCENT})` }}
          >
            {uploading ? (
              <><Loader2 size={18} className="animate-spin" /> Uploading to server…</>
            ) : (
              <><Upload size={18} /> {uploadLabel || `Upload "${parsed.filename}"`}</>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────── */
export default function UploadSamplesPage() {
  const [parsed,      setParsed]      = useState(null);
  const [uploading,   setUploading]   = useState(false);
  const [success,     setSuccess]     = useState(false);
  const [uploadErr,   setUploadErr]   = useState("");
  const [dragging,    setDragging]    = useState(false);
  const [parsing,     setParsing]     = useState(false);
  const [fileError,   setFileError]   = useState("");
  const [history,     setHistory]     = useState([]);
  const [historyLoad, setHistoryLoad] = useState(true);
  const [historyErr,  setHistoryErr]  = useState("");
  const [previewItem, setPreviewItem] = useState(null);
  const [deletingId,  setDeletingId]  = useState(null);

  // ── website selection (defaults to ibsoln) ───────────────────
  const [website, setWebsite] = useState("ibsoln");

  const fetchHistory = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      setHistoryLoad(true);
      setHistoryErr("");
      const res = await getMySamples(token);
      if (res.data.success) setHistory(res.data.data);
      else setHistoryErr(res.data.message || "Failed to load history");
    } catch (err) {
      setHistoryErr(err.response?.data?.message || "Failed to load history");
    } finally {
      setHistoryLoad(false);
    }
  }, []);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      setDeletingId(id);
      await deleteSample(id, token);
      setHistory((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error("Delete failed", err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleUpload = async () => {
    if (!parsed) return;
    const token = localStorage.getItem("token");
    if (!token) { setUploadErr("You are not logged in. Please log in and try again."); return; }
    try {
      setUploading(true);
      setUploadErr("");
      const formData = new FormData();
      formData.append("file",    parsed.file);
      formData.append("website", website);        // ← send website tag to backend
      const res = await uploadSample(formData, token);
      if (res.data.success) {
        setSuccess(true);
        setParsed(null);
        setFileError("");
        fetchHistory();
      } else {
        setUploadErr(res.data.message || "Upload failed");
      }
    } catch (err) {
      setUploadErr(err.response?.data?.message || "Upload failed — please try again");
    } finally {
      setUploading(false);
    }
  };

  const fmtSize = (bytes) => {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Find selected site option for history badge
  const getSiteBadge = (siteValue) => WEBSITE_OPTIONS.find((o) => o.value === siteValue);

  return (
    <PageLayout>
      <div className="min-h-screen" style={{ background: "#f5f7ff", fontFamily: "'Outfit', 'Segoe UI', sans-serif" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap');
          @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
          * { box-sizing: border-box; }
        `}</style>

        {/* HERO HEADER */}
        <div
          className="relative overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #1e3a8a 60%, #1d4ed8 100%)` }}
        >
          <div className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-20"
            style={{ background: "radial-gradient(circle, #60a5fa, transparent 70%)" }} />

          <div className="relative max-w-7xl mx-auto px-6 py-14">
            <div style={{ animation: "fadeUp .5s ease both" }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-blue-300 text-xs font-bold tracking-[0.2em] uppercase">
                  International Business Solutions
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />
                <span className="text-blue-400 text-xs">Upload Portal</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-3">
                Upload Sample<br />
                <span style={{ color: "#60a5fa" }}>Data Files</span>
              </h1>
              <p className="text-blue-200 text-base max-w-lg leading-relaxed">
                Upload your Excel or CSV files and assign them to the correct website — each site shows only its own samples.
              </p>
            </div>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {previewItem && <DataPreviewModal sample={previewItem} onClose={() => setPreviewItem(null)} />}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* LEFT */}
            <div className="lg:col-span-2">
              <UploadZone
                parsed={parsed} setParsed={setParsed}
                uploading={uploading} success={success} uploadErr={uploadErr} setUploadErr={setUploadErr}
                dragging={dragging} setDragging={setDragging}
                parsing={parsing} setParsing={setParsing}
                fileError={fileError} setFileError={setFileError}
                onUpload={handleUpload}
                uploadLabel={parsed ? `Upload "${parsed.filename}" → ${WEBSITE_OPTIONS.find(o => o.value === website)?.label}` : ""}
                successMessage={<>File is now live on <strong>{WEBSITE_OPTIONS.find(o => o.value === website)?.label}</strong>.</>}
                website={website}
                onWebsiteChange={setWebsite}
              />
            </div>

            {/* RIGHT */}
            <div className="lg:col-span-1 space-y-4 mt-15">
              <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-gray-700 mb-2">Upload Info</h3>
                <div className="flex items-center gap-3 text-sm text-gray-600"><Lock size={16} className="text-blue-500" /><span>Files stored securely on server</span></div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><Zap size={16} className="text-blue-500" /><span>Instantly appears on selected site</span></div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><Globe size={16} className="text-purple-500" /><span>3 websites supported</span></div>
                <div className="flex items-center gap-3 text-sm text-gray-600"><FileSpreadsheet size={16} className="text-green-600" /><span>XLSX, XLS, CSV, TXT supported</span></div>
              </div>

              {/* Website legend */}
              <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-sm">
                <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <Globe size={14} className="text-blue-500" /> Website Guide
                </h3>
                <div className="space-y-2">
                  {WEBSITE_OPTIONS.map((opt) => (
                    <div key={opt.value} className="flex items-center gap-2.5 text-xs">
                      <span
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ background: opt.color }}
                      />
                      <span className="font-semibold" style={{ color: opt.color }}>{opt.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl p-5 border border-blue-100" style={{ background: LIGHT }}>
                <h3 className="text-sm font-bold text-blue-800 mb-3 flex items-center gap-2">
                  <Lightbulb size={15} className="text-blue-500" /> Tips for Best Results
                </h3>
                <ul className="space-y-2 text-xs text-blue-700">
                  {[
                    "Select the correct website before uploading",
                    "Ensure the first row contains column headers",
                    "Remove merged cells from Excel before uploading",
                    "CSV files should use comma or semicolon as delimiter",
                    "Large files (10k+ rows) may take a few seconds",
                  ].map((t, i) => (
                    <li key={i} className="flex gap-2"><span className="text-blue-400 flex-shrink-0">▸</span> {t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Upload History */}
          <div className="bg-white mt-10 rounded-2xl border border-blue-100 shadow-sm overflow-hidden">
            <div className="px-5 py-3 flex items-center justify-between"
              style={{ background: `linear-gradient(90deg, ${NAVY} 0%, ${ACCENT} 100%)` }}>
              <div className="flex items-center gap-2">
                <History size={16} className="text-white" />
                <span className="text-white font-bold text-sm">My Upload History</span>
              </div>
              <span className="text-blue-200 text-xs font-semibold">{history.length} file{history.length !== 1 ? "s" : ""}</span>
            </div>

            <div className="divide-y divide-gray-50 max-h-[420px] overflow-y-auto">
              {historyLoad ? (
                <div className="flex flex-col items-center justify-center py-10 gap-2">
                  <Loader2 size={24} className="text-blue-400 animate-spin" />
                  <p className="text-xs text-gray-400">Loading history…</p>
                </div>
              ) : historyErr ? (
                <div className="px-4 py-4 text-xs text-red-500 flex items-center gap-2">
                  <AlertTriangle size={14} /> {historyErr}
                </div>
              ) : history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center px-4">
                  <FileText size={28} className="text-blue-100 mb-2" />
                  <p className="text-xs font-semibold text-gray-500">No uploads yet</p>
                  <p className="text-[11px] text-gray-400 mt-1">Your uploaded files will appear here</p>
                </div>
              ) : (
                history.map((item) => {
                  const isCSV  = item.originalName?.match(/\.(csv|txt)$/i);
                  const badge  = getSiteBadge(item.website);
                  return (
                    <div
                      key={item.id}
                      className="group flex items-center gap-3 px-4 py-3 hover:bg-blue-50/60 transition-colors cursor-pointer"
                      onClick={() => setPreviewItem(item)}
                    >
                      {isCSV
                        ? <FileText size={20} className="text-blue-400 flex-shrink-0" />
                        : <FileSpreadsheet size={20} className="text-green-600 flex-shrink-0" />
                      }
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-gray-800 truncate">{item.originalName}</p>
                        <p className="text-[10px] text-gray-400">
                          {item.rowCount} rows · {item.colCount} cols · {fmtSize(item.fileSize)}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <p className="text-[10px] text-gray-300">
                            {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </p>
                          {/* Website badge */}
                          {badge && (
                            <span
                              className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                              style={{ background: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}
                            >
                              {badge.label}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button onClick={(e) => { e.stopPropagation(); setPreviewItem(item); }}
                          className="p-1.5 rounded-lg hover:bg-blue-100 text-blue-500 transition" title="View data">
                          <Eye size={13} />
                        </button>
                        <button onClick={(e) => handleDelete(item.id, e)} disabled={deletingId === item.id}
                          className="p-1.5 rounded-lg hover:bg-red-100 text-red-400 transition disabled:opacity-50" title="Delete">
                          {deletingId === item.id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </main>
      </div>
    </PageLayout>
  );
}