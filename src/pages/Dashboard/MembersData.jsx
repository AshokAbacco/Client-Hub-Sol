import { useState, useRef, useCallback, useEffect } from "react";
import * as XLSX from "xlsx";
import Papa from "papaparse";
import {
  Upload, FileSpreadsheet, FileText, FilePen, AlertTriangle,
  CheckCircle2, Loader2, History, Trash2, Eye, X,
  Users, UserCircle2, Search, ChevronRight,
} from "lucide-react";

// import axios from "axios";
import { getUsers, getSampleDataPublic, getSamplesByUser, uploadSampleForUser, deleteSample } from "../../api";
import PageLayout from "../../Components/PageLayout";

const NAVY   = "#0f1f5c";
const ACCENT = "#1d4ed8";
const LIGHT  = "#f0f4ff";
const GOLD   = "#d97706";

// const API_BASE_URL = import.meta.env.VITE_API_URL;

/* ─────────────────────────────────────────────────────────────
   COIN TIER CONFIG
   Admin uploads data → user earns coins based on contact count.
   Coins are valid for 6 months from the upload date.
   1 coin = $0.25 USD
───────────────────────────────────────────────────────────────*/
const COIN_TIERS = [
  { id: "none",   label: "No Coins",        contacts: 0,    coins: 0   },
  { id: "t1000",  label: "1,000 Contacts",  contacts: 1000, coins: 100 },
  { id: "t1500",  label: "1,500 Contacts",  contacts: 1500, coins: 150 },
  { id: "t2000",  label: "2,000 Contacts",  contacts: 2000, coins: 200 },
  { id: "custom", label: "Custom",          contacts: null, coins: null },
];
const COIN_VALIDITY_MONTHS = 6;

function addMonths(date, n) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + n);
  return d;
}

/* Auto-suggest a tier index based on the number of rows in the uploaded file */
function suggestTierIdx(rowCount) {
  if (rowCount >= 2000) return 3;
  if (rowCount >= 1500) return 2;
  if (rowCount >= 1000) return 1;
  return 0;
}

/* ─────────────────────────────────────────────────────────────
   DATA PREVIEW MODAL
───────────────────────────────────────────────────────────────*/
function DataPreviewModal({ sample, onClose }) {
  const [loading, setLoading] = useState(true);
  const [data,    setData]    = useState(null);
  const [error,   setError]   = useState("");
  const [search,  setSearch]  = useState("");
  const [page,    setPage]    = useState(1);
  const PAGE_SIZE = 10;

  useEffect(() => {
    getSampleDataPublic(sample.id)
      .then(r => { if (r.data.success) setData(r.data.data); else setError(r.data.message); })
      .catch(e => setError(e.response?.data?.message || "Failed to load data"))
      .finally(() => setLoading(false));
  }, [sample.id]);

  const filtered   = data ? data.rows.filter(row => row.some(c => String(c ?? "").toLowerCase().includes(search.toLowerCase()))) : [];
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(10,20,60,0.6)", backdropFilter: "blur(4px)" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-7xl max-h-[90vh] flex flex-col overflow-hidden"
        style={{ animation: "fadeUp .25s ease both" }}>

        <div className="px-6 py-4 flex items-center justify-between flex-shrink-0"
          style={{ background: `linear-gradient(90deg, ${NAVY} 0%, ${ACCENT} 100%)` }}>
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
          <button onClick={onClose} className="text-white/70 hover:text-white p-1 hover:bg-white/10 rounded-lg transition">
            <X size={20} />
          </button>
        </div>

        {data && (
          <div className="px-6 py-3 border-b border-gray-100 flex-shrink-0">
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search all records…"
              className="w-full border border-blue-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 text-gray-700" />
          </div>
        )}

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
                  <th className="px-3 py-3 text-center text-[10px] font-bold text-gray-400 uppercase w-10">#</th>
                  {data.headers.map((h, i) => (
                    <th key={i} className="px-4 py-3 text-left text-[10px] font-bold text-gray-500 uppercase whitespace-nowrap">
                      {h || `Col ${i + 1}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginated.length === 0 ? (
                  <tr><td colSpan={data.headers.length + 1} className="text-center py-10 text-gray-400">No matching records</td></tr>
                ) : paginated.map((row, ri) => (
                  <tr key={ri} className="hover:bg-blue-50/50 transition-colors">
                    <td className="px-3 py-2.5 text-center text-xs text-gray-300 font-mono">{(page - 1) * PAGE_SIZE + ri + 1}</td>
                    {data.headers.map((_, ci) => (
                      <td key={ci} className="px-4 py-2.5 text-gray-700 whitespace-nowrap max-w-[200px] truncate">{String(row[ci] ?? "")}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {data && filtered.length > PAGE_SIZE && (
          <div className="flex items-center justify-between gap-3 px-6 py-3 bg-gray-50 border-t border-gray-100 flex-shrink-0">
            <p className="text-xs text-gray-400">
              Showing <b>{Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}</b>–<b>{Math.min(page * PAGE_SIZE, filtered.length)}</b> of <b>{filtered.length}</b>
              {search && <> (filtered from <b>{data.rows.length}</b>)</>}
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1 rounded text-xs text-gray-500 hover:bg-blue-100 disabled:opacity-30 transition">Prev</button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const start = Math.max(1, Math.min(page - 2, totalPages - 4));
                const p = start + i;
                return (
                  <button key={p} onClick={() => setPage(p)}
                    className="px-3 py-1 rounded text-xs font-semibold transition"
                    style={p === page ? { background: ACCENT, color: "#fff" } : { color: "#6b7280" }}>{p}</button>
                );
              })}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1 rounded text-xs text-gray-500 hover:bg-blue-100 disabled:opacity-30 transition">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   COIN AWARD PANEL
   Appears after the file is parsed.
   Auto-suggests the correct tier from the row count.
───────────────────────────────────────────────────────────────*/
function CoinAwardPanel({ rowCount, tierIdx, setTierIdx, customCoins, setCustomCoins }) {
  const tier     = COIN_TIERS[tierIdx];
  const isCustom = tier.id === "custom";
  const isNone   = tier.id === "none";
  const coins    = isCustom ? (Number(customCoins) || 0) : tier.coins;
  const expiry   = coins > 0 ? addMonths(new Date(), COIN_VALIDITY_MONTHS) : null;

  return (
    <div className="rounded-2xl border-2 overflow-hidden" style={{ borderColor: "#fcd34d" }}>
      {/* Header */}
      <div className="px-5 py-3 flex items-center gap-3" style={{ background: "#fffbeb" }}>
        <span className="text-2xl">🪙</span>
        <div>
          <p className="text-sm font-extrabold" style={{ color: GOLD }}>Award Coins with this Upload</p>
          <p className="text-[11px] text-yellow-700">
            Pick the tier that matches the contact count — coins are saved directly to the user's profile.
            Valid for <b>{COIN_VALIDITY_MONTHS} months</b> · 1 coin = $0.25
          </p>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4" style={{ background: "#fffdf0" }}>
        {/* Tier grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {COIN_TIERS.map((t, i) => {
            const active = tierIdx === i;
            return (
              <button key={t.id}
                onClick={() => { setTierIdx(i); setCustomCoins(""); }}
                className="flex flex-col items-center justify-center px-2 py-3 rounded-xl border-2 transition-all text-center"
                style={{
                  borderColor: active ? GOLD   : "#fde68a",
                  background:  active ? GOLD   : "#fff",
                  color:       active ? "#fff" : "#92400e",
                  boxShadow:   active ? `0 2px 12px ${GOLD}44` : "none",
                  transform:   active ? "scale(1.04)" : "scale(1)",
                }}>
                <span className="text-xs font-bold leading-tight">{t.label}</span>
                {t.coins !== null && t.coins > 0 && (
                  <span className="text-[11px] mt-1 font-black" style={{ opacity: active ? 1 : 0.65 }}>
                    🪙 {t.coins}
                  </span>
                )}
                {t.id === "none" && <span className="text-[11px] mt-1" style={{ opacity: 0.4 }}>—</span>}
                {t.id === "custom" && <span className="text-[11px] mt-1">✏️ any</span>}
              </button>
            );
          })}
        </div>

        {/* Auto-suggest callout */}
        {rowCount > 0 && tierIdx === suggestTierIdx(rowCount) && tierIdx !== 0 && (
          <div className="flex items-center gap-2 text-[11px] font-semibold text-yellow-800 bg-yellow-100 rounded-xl px-3 py-2">
            ✨ Auto-suggested based on <b>{rowCount.toLocaleString()} rows</b> detected in your file.
          </div>
        )}

        {/* Custom amount input */}
        {isCustom && (
          <div className="flex items-center gap-2">
            <span className="text-yellow-700 font-bold">🪙</span>
            <input type="number" min="1" max="99999"
              value={customCoins}
              onChange={e => setCustomCoins(e.target.value)}
              placeholder="Enter coins to award…"
              className="flex-1 border-2 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none"
              style={{ borderColor: "#fcd34d", color: "#78350f" }} />
            <span className="text-xs text-yellow-700 font-semibold">coins</span>
          </div>
        )}

        {/* Live summary */}
        {!isNone && coins > 0 ? (
          <div className="flex items-start gap-3 rounded-xl px-4 py-3"
            style={{ background: "#fef3c7", border: "1px solid #fcd34d" }}>
            <span className="text-xl mt-0.5">🪙</span>
            <div>
              <p className="text-sm font-extrabold text-yellow-900">
                {coins} coins will be credited to this user's wallet
              </p>
              <p className="text-[11px] text-yellow-700 mt-0.5">
                Coins expire on{" "}
                <b>{expiry?.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</b>.
                Stored in user's profile immediately on upload.
              </p>
            </div>
          </div>
        ) : isNone ? (
          <p className="text-[11px] text-gray-400 text-center italic">
            No coins will be awarded for this upload.
          </p>
        ) : null}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   UPLOAD ZONE
───────────────────────────────────────────────────────────────*/
function UploadZone({
  parsed, setParsed, uploading, success, uploadErr, setUploadErr,
  dragging, setDragging, parsing, setParsing, fileError, setFileError,
  onUpload, uploadLabel, successMessage,
  tierIdx, setTierIdx, customCoins, setCustomCoins,
}) {
  const inputRef = useRef();

  const processFile = useCallback((file) => {
    setFileError(""); setParsed(null); setUploadErr("");
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();
    if (!["csv", "txt", "xlsx", "xls"].includes(ext)) {
      setFileError(`Unsupported format ".${ext}". Upload CSV, TXT, XLSX, or XLS.`);
      return;
    }
    setParsing(true);
    if (ext === "xlsx" || ext === "xls") {
      const reader = new FileReader();
      reader.onload = e => {
        try {
          const wb  = XLSX.read(e.target.result, { type: "array" });
          const ws  = wb.Sheets[wb.SheetNames[0]];
          const raw = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
          if (raw.length < 2) { setFileError("Sheet appears empty."); setParsing(false); return; }
          const rows = raw.slice(1);
          setParsed({ headers: raw[0].map(String), rows, filename: file.name, file });
          setTierIdx(suggestTierIdx(rows.length));
        } catch { setFileError("Could not parse Excel file."); }
        setParsing(false);
      };
      reader.readAsArrayBuffer(file);
    } else {
      Papa.parse(file, {
        skipEmptyLines: true,
        complete: ({ data }) => {
          if (data.length < 2) { setFileError("File appears empty."); setParsing(false); return; }
          const rows = data.slice(1);
          setParsed({ headers: data[0].map(String), rows, filename: file.name, file });
          setTierIdx(suggestTierIdx(rows.length));
          setParsing(false);
        },
        error: () => { setFileError("Could not parse file."); setParsing(false); },
      });
    }
  }, [setFileError, setParsed, setUploadErr, setParsing, setTierIdx]);

  const onDragOver  = e => { e.preventDefault(); setDragging(true); };
  const onDragLeave = ()  => setDragging(false);
  const onDrop      = e  => { e.preventDefault(); setDragging(false); processFile(e.dataTransfer.files[0]); };
  const previewRows = parsed?.rows.slice(0, 5) ?? [];

  return (
    <div className="space-y-5">

      {/* Success banner */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-2xl px-5 py-4 flex items-center gap-3 shadow-sm"
          style={{ animation: "fadeUp .3s ease both" }}>
          <CheckCircle2 size={22} className="text-green-500 flex-shrink-0" />
          <div>
            <p className="font-bold text-sm">Upload Successful!</p>
            <p className="text-xs text-green-600 mt-0.5">{successMessage}</p>
          </div>
        </div>
      )}

      {/* ── STEP 1: Choose File ── */}
      <div>
        <h2 className="text-sm font-extrabold text-gray-800 mb-1 flex items-center gap-2">
          <span className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-black flex-shrink-0"
            style={{ background: ACCENT }}>1</span>
          Choose File to Upload
        </h2>
        <p className="text-xs text-gray-400 ml-8 mb-3">CSV, XLSX, XLS or TXT — drag & drop or click to browse</p>

        <div
          onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className="relative cursor-pointer rounded-2xl border-2 transition-all duration-300 select-none"
          style={{
            borderColor: dragging ? ACCENT : parsed ? "#22c55e" : "#c7d7f7",
            borderStyle: "dashed",
            background:  dragging ? "#dbeafe" : parsed ? "#f0fdf4" : "#f8faff",
            boxShadow:   dragging ? `0 0 0 4px ${ACCENT}22` : "none",
          }}
        >
          <input ref={inputRef} type="file" accept=".csv,.txt,.xlsx,.xls" className="hidden"
            onChange={e => processFile(e.target.files[0])} />

          <div className="flex flex-col items-center justify-center py-10 px-8 text-center">
            {parsing ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-blue-600 font-semibold text-sm">Parsing file…</p>
              </div>
            ) : parsed ? (
              <div className="flex flex-col items-center gap-2">
                <CheckCircle2 size={36} className="text-green-500" />
                <p className="font-bold text-green-700 text-sm">{parsed.filename}</p>
                <p className="text-xs text-green-600">
                  <b>{parsed.rows.length.toLocaleString()}</b> rows · <b>{parsed.headers.length}</b> columns detected
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">Click to replace file</p>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-md"
                  style={{ background: `linear-gradient(135deg, ${NAVY} 0%, ${ACCENT} 100%)` }}>
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <h3 className="text-base font-extrabold text-gray-800 mb-1">Drop your data file here</h3>
                <p className="text-gray-500 text-xs mb-4">or click to browse from your computer</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {[
                    { ext: "XLSX", color: "#1d6f42", bg: "#e6f4ec", Icon: FileSpreadsheet },
                    { ext: "XLS",  color: "#1d6f42", bg: "#e6f4ec", Icon: FileSpreadsheet },
                    { ext: "CSV",  color: "#0369a1", bg: "#e0f2fe", Icon: FileText },
                    { ext: "TXT",  color: "#7c3aed", bg: "#ede9fe", Icon: FilePen },
                  ].map(({ ext, color, bg, Icon }) => (
                    <span key={ext} className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg border"
                      style={{ color, background: bg, borderColor: color + "40" }}>
                      <Icon size={12} /> .{ext}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>

          {fileError && (
            <div className="mx-5 mb-4 bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl px-4 py-3 flex items-center gap-2">
              <AlertTriangle size={14} /> {fileError}
            </div>
          )}
        </div>
      </div>

      {/* ── STEP 2 & 3: Shown only after file parsed ── */}
      {parsed && (
        <>
          {/* STEP 2: Coin Award */}
          <div style={{ animation: "fadeUp .3s ease both" }}>
            <h2 className="text-sm font-extrabold text-gray-800 mb-1 flex items-center gap-2">
              <span className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-black flex-shrink-0"
                style={{ background: GOLD }}>2</span>
              Award Coins to User
            </h2>
            <p className="text-xs text-gray-400 ml-8 mb-3">
              Select the contact tier — coins stored in user's profile the moment you upload
            </p>
            <CoinAwardPanel
              rowCount={parsed.rows.length}
              tierIdx={tierIdx} setTierIdx={setTierIdx}
              customCoins={customCoins} setCustomCoins={setCustomCoins}
            />
          </div>

          {/* STEP 3: Preview & Upload */}
          <div style={{ animation: "fadeUp .4s ease both" }}>
            <h2 className="text-sm font-extrabold text-gray-800 mb-1 flex items-center gap-2">
              <span className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-black flex-shrink-0"
                style={{ background: ACCENT }}>3</span>
              Preview & Upload
            </h2>
            <p className="text-xs text-gray-400 ml-8 mb-3">Confirm the data below, then click Upload</p>

            <div className="rounded-2xl overflow-hidden border border-blue-100 shadow-sm">
              <div className="px-5 py-3 flex items-center gap-2"
                style={{ background: `linear-gradient(90deg, ${NAVY} 0%, ${ACCENT} 100%)` }}>
                <FileSpreadsheet size={15} className="text-white" />
                <span className="text-white font-bold text-sm">Data Preview (first 5 rows)</span>
                <span className="ml-auto text-blue-200 text-xs">
                  {parsed.rows.length.toLocaleString()} rows · {parsed.headers.length} cols
                </span>
              </div>
              <div className="overflow-x-auto max-h-40">
                <table className="min-w-full text-xs">
                  <thead>
                    <tr style={{ background: LIGHT }}>
                      {parsed.headers.map((h, i) => (
                        <th key={i} className="px-4 py-2 text-left font-bold text-gray-500 uppercase whitespace-nowrap">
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
                <AlertTriangle size={15} /> {uploadErr}
              </div>
            )}

            <button onClick={onUpload} disabled={uploading}
              className="mt-4 w-full flex items-center justify-center gap-3 py-4 rounded-xl text-white font-bold text-sm shadow-lg hover:scale-[1.01] transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{ background: `linear-gradient(90deg, ${NAVY}, ${ACCENT})` }}>
              {uploading
                ? <><Loader2 size={18} className="animate-spin" /> Uploading & crediting coins…</>
                : <><Upload size={18} /> {uploadLabel || `Upload "${parsed.filename}"`}</>}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────────────────*/
export default function MembersDataPage() {
  const [users,        setUsers]        = useState([]);
  const [usersLoad,    setUsersLoad]    = useState(true);
  const [usersErr,     setUsersErr]     = useState("");
  const [userSearch,   setUserSearch]   = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const [parsed,    setParsed]    = useState(null);
  const [uploading, setUploading] = useState(false);
  const [success,   setSuccess]   = useState(false);
  const [uploadErr, setUploadErr] = useState("");
  const [dragging,  setDragging]  = useState(false);
  const [parsing,   setParsing]   = useState(false);
  const [fileError, setFileError] = useState("");

  // Coin award state
  const [tierIdx,     setTierIdx]     = useState(0);
  const [customCoins, setCustomCoins] = useState("");
  const [lastAward,   setLastAward]   = useState(null); // saved for success message

  const [userHistory, setUserHistory] = useState([]);
  const [historyLoad, setHistoryLoad] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [deletingId,  setDeletingId]  = useState(null);

  /* ── fetch all users (and refresh after upload) ── */
  const fetchUsers = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await getUsers(token);
      if (res.data.success) setUsers(res.data.data);
      else setUsersErr(res.data.message || "Failed to load users");
    } catch (err) {
      setUsersErr(err.response?.data?.message || "Failed to load users");
    } finally {
      setUsersLoad(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  /* ── fetch upload history for the selected user ── */
  const fetchUserHistory = useCallback(async (userId) => {
    const token = localStorage.getItem("token");
    if (!token || !userId) return;
    setHistoryLoad(true);
    try {
      const res = await getSamplesByUser(userId, token);
      setUserHistory(res.data.success ? res.data.data : []);
    } catch (err) {
      setUserHistory([]);
    } finally {
      setHistoryLoad(false);
    }
  }, []);

  const handleSelectUser = user => {
    setSelectedUser(user);
    setParsed(null); setSuccess(false); setUploadErr("");
    setFileError(""); setTierIdx(0); setCustomCoins(""); setLastAward(null);
    fetchUserHistory(user.id);
  };

  /* ── Resolve how many coins to award ── */
  const resolveCoins = () => {
    const tier = COIN_TIERS[tierIdx];
    if (tier.id === "custom") return Number(customCoins) || 0;
    return tier.coins || 0;
  };

  /* ── Main upload handler ──
     1. Sends file + userId + coinsToAward + coinsExpiresAt to backend
     2. Backend saves file AND updates user.coinBalance + user.totalCoinsEarned + user.coinExpiresAt
     3. Frontend refreshes user list so badge shows new balance instantly
  ── */
  const handleUpload = async () => {
    if (!parsed || !selectedUser) return;
    const token = localStorage.getItem("token");
    if (!token) { setUploadErr("You are not logged in."); return; }

    const coinsToAward = resolveCoins();
    const expiresAt    = coinsToAward > 0
      ? addMonths(new Date(), COIN_VALIDITY_MONTHS).toISOString()
      : null;

    setUploading(true);
    setUploadErr("");

    try {
      const formData = new FormData();
      formData.append("file",   parsed.file);
      formData.append("userId", selectedUser.id);
      // Always send coin fields — backend ignores if 0
      formData.append("coinsToAward",   coinsToAward);
      if (expiresAt) formData.append("coinsExpiresAt", expiresAt);

      const res = await uploadSampleForUser(formData, token);

      if (res.data.success) {
        setSuccess(true);
        setLastAward(coinsToAward > 0
          ? { coins: coinsToAward, expiry: new Date(expiresAt) }
          : null
        );
        setParsed(null);
        setFileError("");
        setTierIdx(0);
        setCustomCoins("");
        fetchUserHistory(selectedUser.id);
        fetchUsers(); // ← refreshes coinBalance badge in the sidebar
      } else {
        setUploadErr(res.data.message || "Upload failed");
      }
    } catch (err) {
      setUploadErr(err.response?.data?.message || "Upload failed — please try again");
    } finally {
      setUploading(false);
    }
  };

  /* ── Delete a sample ── */
  const handleDelete = async (id, e) => {
    e.stopPropagation();
    const token = localStorage.getItem("token");
    if (!token) return;
    setDeletingId(id);
    try {
    await deleteSample(id, token);
      setUserHistory(prev => prev.filter(s => s.id !== id));
    } catch (err) { console.error("Delete failed", err); }
    finally { setDeletingId(null); }
  };

  const fmtSize = bytes => {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  const filteredUsers = users.filter(u => {
    const q = userSearch.toLowerCase();
    return `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  /* ── Success message text ── */
  const successMessage = (() => {
    const base = `Data saved to ${selectedUser?.firstName} ${selectedUser?.lastName}'s account.`;
    if (!lastAward) return base;
    return `${base} 🪙 ${lastAward.coins} coins credited to their wallet — valid until ${lastAward.expiry.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}.`;
  })();

  /* Live coin balance for the currently selected user (updated after upload) */
  const liveBalance = users.find(u => u.id === selectedUser?.id)?.coinBalance ?? selectedUser?.coinBalance ?? 0;

  return (
    <PageLayout>
      <div className="min-h-screen" style={{ background: "#f5f7ff", fontFamily: "'Outfit','Segoe UI',sans-serif" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap');
          @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
          * { box-sizing: border-box; }
        `}</style>

        {/* ── HERO ── */}
        <div className="relative overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #1e3a8a 60%, #1d4ed8 100%)` }}>
          <div className="absolute inset-0 opacity-[0.07]"
            style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "40px 40px" }} />
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-20"
            style={{ background: "radial-gradient(circle, #60a5fa, transparent 70%)" }} />
          <div className="relative max-w-7xl mx-auto px-6 py-12" style={{ animation: "fadeUp .5s ease both" }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-blue-300 text-xs font-bold tracking-[0.2em] uppercase">International Business Solutions</span>
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />
              <span className="text-blue-400 text-xs">Member Data Portal</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-2">
              Members<br /><span style={{ color: "#60a5fa" }}>Individual Data</span>
            </h1>
            <p className="text-blue-200 text-sm max-w-lg leading-relaxed">
              Upload contact data to a member's account and instantly award coins to their profile.
            </p>
          </div>
        </div>

        {/* ── MAIN ── */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {previewItem && <DataPreviewModal sample={previewItem} onClose={() => setPreviewItem(null)} />}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* ── LEFT: Member list ── */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden sticky top-4">
                <div className="px-4 py-3 flex items-center gap-2"
                  style={{ background: `linear-gradient(90deg, ${NAVY} 0%, ${ACCENT} 100%)` }}>
                  <Users size={14} className="text-white" />
                  <span className="text-white font-bold text-sm">Select Member</span>
                  <span className="ml-auto text-blue-200 text-xs">{users.length} members</span>
                </div>

                <div className="px-3 py-2.5 border-b border-gray-100">
                  <div className="relative">
                    <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input value={userSearch} onChange={e => setUserSearch(e.target.value)}
                      placeholder="Search by name or email…"
                      className="w-full pl-8 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 text-gray-700" />
                  </div>
                </div>

                <div className="divide-y divide-gray-50 max-h-[520px] overflow-y-auto">
                  {usersLoad ? (
                    <div className="flex flex-col items-center justify-center py-10 gap-2">
                      <Loader2 size={20} className="text-blue-400 animate-spin" />
                      <p className="text-xs text-gray-400">Loading members…</p>
                    </div>
                  ) : usersErr ? (
                    <div className="px-4 py-4 text-xs text-red-500 flex items-center gap-2">
                      <AlertTriangle size={12} /> {usersErr}
                    </div>
                  ) : filteredUsers.length === 0 ? (
                    <div className="text-center py-8 text-xs text-gray-400">No members found</div>
                  ) : filteredUsers.map(user => {
                    const isSelected = selectedUser?.id === user.id;
                    const initials   = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase();
                    return (
                      <div key={user.id}
                        onClick={() => handleSelectUser(user)}
                        className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors"
                        style={{
                          background: isSelected ? "#eff6ff" : "transparent",
                          borderLeft: isSelected ? `3px solid ${ACCENT}` : "3px solid transparent",
                        }}>
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{ background: isSelected ? ACCENT : "#e0e7ff", color: isSelected ? "#fff" : "#3730a3" }}>
                          {initials || <UserCircle2 size={14} />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-gray-800 truncate">{user.firstName} {user.lastName}</p>
                          <p className="text-[10px] text-gray-400 truncate">{user.email}</p>
                          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                            <span className="text-[10px] font-semibold"
                              style={{ color: user.role === "admin" ? "#7c3aed" : "#2563eb" }}>{user.role}</span>
                            {/* Coin balance — always visible, updates live after upload */}
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                              style={{ background: "#fef9c3", color: GOLD }}>
                              🪙 {user.coinBalance ?? 0}
                            </span>
                          </div>
                        </div>
                        {isSelected && <ChevronRight size={13} className="text-blue-500 flex-shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* ── RIGHT: Upload + history ── */}
            <div className="lg:col-span-2 space-y-6">
              {!selectedUser ? (
                <div className="bg-white rounded-2xl border-2 border-dashed border-blue-200 flex flex-col items-center justify-center py-24 text-center px-6">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: LIGHT }}>
                    <UserCircle2 size={32} className="text-blue-400" />
                  </div>
                  <h3 className="text-base font-bold text-gray-700 mb-1">Select a Member First</h3>
                  <p className="text-sm text-gray-400">Choose a member from the left panel to upload their data and award coins.</p>
                </div>
              ) : (
                <>
                  {/* Selected user banner with live coin balance */}
                  <div className="rounded-2xl px-5 py-4 flex items-center gap-4 border border-blue-200"
                    style={{ background: "#eff6ff" }}>
                    <div className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                      style={{ background: ACCENT, color: "#fff" }}>
                      {`${selectedUser.firstName?.[0] ?? ""}${selectedUser.lastName?.[0] ?? ""}`.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-extrabold text-gray-800">
                          {selectedUser.firstName} {selectedUser.lastName}
                        </p>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                          style={{ background: "#dbeafe", color: ACCENT }}>ID: {selectedUser.id}</span>
                      </div>
                      <p className="text-xs text-gray-500">{selectedUser.email}</p>
                      {/* Live wallet balance — updates immediately after a successful upload */}
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-xs font-extrabold" style={{ color: GOLD }}>
                          🪙 Wallet Balance: {liveBalance} coins
                        </span>
                      </div>
                    </div>
                    <button onClick={() => setSelectedUser(null)}
                      className="text-gray-400 hover:text-gray-600 transition p-1">
                      <X size={16} />
                    </button>
                  </div>

                  {/* Upload zone (file + coin award + preview) */}
                  <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-6">
                    <UploadZone
                      parsed={parsed} setParsed={setParsed}
                      uploading={uploading} success={success}
                      uploadErr={uploadErr} setUploadErr={setUploadErr}
                      dragging={dragging} setDragging={setDragging}
                      parsing={parsing} setParsing={setParsing}
                      fileError={fileError} setFileError={setFileError}
                      onUpload={handleUpload}
                      uploadLabel={`Upload & Credit Coins → ${selectedUser.firstName} ${selectedUser.lastName}`}
                      successMessage={successMessage}
                      tierIdx={tierIdx} setTierIdx={setTierIdx}
                      customCoins={customCoins} setCustomCoins={setCustomCoins}
                    />
                  </div>

                  {/* Upload history */}
                  <div className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden">
                    <div className="px-5 py-3 flex items-center gap-2"
                      style={{ background: `linear-gradient(90deg, ${NAVY} 0%, ${ACCENT} 100%)` }}>
                      <History size={14} className="text-white" />
                      <span className="text-white font-bold text-sm">{selectedUser.firstName}'s Upload History</span>
                      <span className="ml-auto text-blue-200 text-xs">
                        {userHistory.length} file{userHistory.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
                      {historyLoad ? (
                        <div className="flex items-center justify-center py-8 gap-2">
                          <Loader2 size={16} className="text-blue-400 animate-spin" />
                          <p className="text-xs text-gray-400">Loading…</p>
                        </div>
                      ) : userHistory.length === 0 ? (
                        <div className="flex flex-col items-center py-8 text-center px-4">
                          <FileText size={22} className="text-blue-100 mb-2" />
                          <p className="text-xs text-gray-400">No uploads yet for this member</p>
                        </div>
                      ) : userHistory.map(item => {
                        const isCSV = item.originalName?.match(/\.(csv|txt)$/i);
                        return (
                          <div key={item.id}
                            className="group flex items-center gap-3 px-4 py-3 hover:bg-blue-50/50 transition-colors cursor-pointer"
                            onClick={() => setPreviewItem(item)}>
                            {isCSV
                              ? <FileText size={15} className="text-blue-400 flex-shrink-0" />
                              : <FileSpreadsheet size={15} className="text-green-600 flex-shrink-0" />}
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-gray-800 truncate">{item.originalName}</p>
                              <p className="text-[10px] text-gray-400">
                                {item.rowCount.toLocaleString()} rows · {item.colCount} cols · {fmtSize(item.fileSize)}
                              </p>
                              <p className="text-[10px] text-gray-300">
                                {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={e => { e.stopPropagation(); setPreviewItem(item); }}
                                className="p-1.5 rounded-lg hover:bg-blue-100 text-blue-500 transition">
                                <Eye size={12} />
                              </button>
                              <button onClick={e => handleDelete(item.id, e)} disabled={deletingId === item.id}
                                className="p-1.5 rounded-lg hover:bg-red-100 text-red-400 transition disabled:opacity-50">
                                {deletingId === item.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </PageLayout>
  );
}