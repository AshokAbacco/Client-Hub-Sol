// clienthub = /src/pages/Samples.jsx
//
// ─── WEBSITE CONFIG ───────────────────────────────────────────────────────────
// This tells the backend which site's samples to return.
// "ibsoln" = ibsoln.com  |  "clienthub" = clienthubsolutions.com  |  "worldconnectleads" = worldconnectleads.com
const SITE_WEBSITE = "clienthub";

const SITE_BRANDS = {
  ibsoln: {
    brand:       "IBS",
    fullName:    "International Business Solutions",
    tagline:     "IBS",
    portalLabel: "Data Samples Portal",
    adminEmail:  "info@ibsoln.com",
  },
  clienthub: {
    brand:       "ClientHub Solutions",
    fullName:    "ClientHub Solutions",
    tagline:     "Client Hub Solutions",
    portalLabel: "Data Samples Portal",
    adminEmail:  "info@clienthubsolutions.com",
  },
  worldconnectleads: {
    brand:       "World Connect Leads",
    fullName:    "World Connect Leads",
    tagline:     "World Connect Leads",
    portalLabel: "Data Samples Portal",
    adminEmail:  "info@worldconnectleads.com",
  },
};

const SITE = SITE_BRANDS[SITE_WEBSITE] || SITE_BRANDS.ibsoln;
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
// import axios from "axios";
import {
  FolderOpen, Clock, FileSpreadsheet, FileText,
  Database, AlertTriangle, Loader2, RefreshCw,
  Download, CheckCircle2, X, User, Mail, MapPin, Building2,
  Eye, HardDrive, Hash, Columns, Calendar, Info, Search
} from "lucide-react";

const NAVY   = "#0f1f5c";
const ACCENT = "#1d4ed8";
const LIGHT  = "#f0f4ff";

// const API_BASE_URL = import.meta.env.VITE_API_URL;
import { getAllSamples, requestDownload } from "../api";

/* ─── helpers ─────────────────────────────────────────────── */
function StatPill({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2 bg-white/80 border border-blue-100 rounded-xl px-4 py-2 shadow-sm">
      <Icon className="text-blue-600" size={18} />
      <div>
        <p className="text-[10px] text-gray-400 uppercase tracking-wider leading-none">{label}</p>
        <p className="text-sm font-bold text-gray-800 leading-tight">{value}</p>
      </div>
    </div>
  );
}

function fmtSize(bytes) {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/* ─── FormField ───────────────────────────────────────────── */
function FormField({ id, label, icon: Icon, placeholder, type = "text", multiline, value, onChange, error }) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-600 mb-1.5">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-2.5 text-blue-400 pointer-events-none">
          <Icon size={15} />
        </span>
        {multiline ? (
          <textarea
            rows={2}
            value={value}
            onChange={(e) => onChange(id, e.target.value)}
            placeholder={placeholder}
            className={`w-full pl-9 pr-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 resize-none transition
              ${error ? "border-red-300 focus:ring-red-200 bg-red-50" : "border-blue-200 focus:ring-blue-200 bg-white"}`}
          />
        ) : (
          <input
            type={type}
            value={value}
            onChange={(e) => onChange(id, e.target.value)}
            placeholder={placeholder}
            className={`w-full pl-9 pr-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 transition
              ${error ? "border-red-300 focus:ring-red-200 bg-red-50" : "border-blue-200 focus:ring-blue-200 bg-white"}`}
          />
        )}
      </div>
      {error && <p className="text-red-500 text-[11px] mt-1 ml-1">{error}</p>}
    </div>
  );
}

/* ─── File Details Modal ──────────────────────────────────── */
function FileDetailsModal({ sample, onClose, onDownload }) {
  const isCSV = sample?.originalName?.match(/\.(csv|txt)$/i);
  const details = [
    { label: "File Name",  value: sample.originalName,   icon: FileText },
    { label: "File Size",  value: fmtSize(sample.fileSize), icon: HardDrive },
    { label: "Total Rows", value: sample.rowCount?.toLocaleString(), icon: Hash },
    { label: "Columns",    value: sample.colCount,        icon: Columns },
    { label: "Format",     value: sample.originalName?.split(".").pop().toUpperCase(), icon: Info },
    { label: "Uploaded",   value: new Date(sample.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), icon: Calendar },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(10,20,60,0.65)", backdropFilter: "blur(6px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
        style={{ animation: "fadeUp .25s ease both" }}
      >
        {/* header */}
        <div
          className="px-6 py-5 flex items-center justify-between"
          style={{ background: `linear-gradient(90deg, ${NAVY} 0%, ${ACCENT} 100%)` }}
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
              {isCSV
                ? <FileText size={20} className="text-white" />
                : <FileSpreadsheet size={20} className="text-white" />
              }
            </div>
            <div>
              <p className="text-white font-extrabold text-sm leading-tight">{sample.originalName}</p>
              <p className="text-blue-200 text-xs mt-0.5">File Details</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition p-1.5 hover:bg-white/10 rounded-lg"
          >
            <X size={18} />
          </button>
        </div>

        {/* body */}
        <div className="px-6 py-5">
          {/* badges */}
          <div className="flex flex-wrap gap-2 mb-5">
            <span className="text-xs font-bold px-3 py-1 rounded-full text-blue-700 border border-blue-200" style={{ background: LIGHT }}>
              {sample.rowCount?.toLocaleString()} rows
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full text-blue-700 border border-blue-200" style={{ background: LIGHT }}>
              {sample.colCount} columns
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full text-blue-700 border border-blue-200" style={{ background: LIGHT }}>
              {fmtSize(sample.fileSize)}
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-green-50 text-green-700 border border-green-200">
              {sample.originalName?.split(".").pop().toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-5">
            {details.map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-xl px-4 py-3 border border-gray-100 bg-gray-50 flex items-start gap-2.5">
                <Icon size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold mb-0.5">{label}</p>
                  <p className="text-sm font-semibold text-gray-700 truncate">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-xl font-bold text-sm border border-gray-200 text-gray-600 hover:bg-gray-50 transition shadow-sm cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => { onClose(); onDownload(); }}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold text-sm shadow-md hover:scale-[1.01] transition-all cursor-pointer"
              style={{ background: `linear-gradient(90deg, ${NAVY}, ${ACCENT})` }}
            >
              <Download size={15} /> Download
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Download Form Modal ──────────────────────────────────── */
function DownloadFormModal({ sample, onClose }) {
  const [form, setForm]        = useState({ name: "", email: "", address: "", companyName: "" });
  const [errors, setErrors]    = useState({});
  const [submitting, setSub]   = useState(false);
  const [submitErr, setSubErr] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim())        e.name        = "Full name is required";
    if (!form.email.trim())       e.email       = "Email address is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    if (!form.companyName.trim()) e.companyName = "Company name is required";
    if (!form.address.trim())     e.address     = "Address is required";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    try {
      setSub(true);
      setSubErr("");
      const res = await requestDownload({
        sampleId:    sample.id,
        source:      SITE_WEBSITE,
        sampleName:  sample.originalName,
        name:        form.name.trim(),
        email:       form.email.trim(),
        address:     form.address.trim(),
        companyName: form.companyName.trim(),
      });
      if (res.data.success) {
        setSubmitted(true);
      } else {
        setSubErr(res.data.message || "Something went wrong. Please try again.");
      }
    } catch (err) {
      setSubErr(err.response?.data?.message || "Failed to submit. Please try again.");
    } finally {
      setSub(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(10,20,60,0.65)", backdropFilter: "blur(5px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
        style={{ animation: "fadeUp .25s ease both" }}
      >
        {/* header */}
        <div
          className="px-6 py-5 flex items-center justify-between"
          style={{ background: `linear-gradient(90deg, ${NAVY} 0%, ${ACCENT} 100%)` }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Download size={18} className="text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Request Download</p>
              <p className="text-blue-200 text-xs truncate max-w-[200px]">{sample.originalName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition p-1 hover:bg-white/10 rounded-lg"
          >
            <X size={18} />
          </button>
        </div>

        {/* body */}
        <div className="px-6 py-5">
          {submitted ? (
            <div className="text-center py-4" style={{ animation: "fadeUp .3s ease both" }}>
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={40} className="text-green-500" />
              </div>
              <h3 className="text-lg font-extrabold text-gray-800 mb-2">Check Your Email!</h3>
              <p className="text-sm text-gray-500 mb-3 leading-relaxed">
                We've sent the file download link to:
              </p>
              <div
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-blue-200 mb-4"
                style={{ background: LIGHT }}
              >
                <Mail size={16} className="text-blue-500 flex-shrink-0" />
                <span className="text-sm font-bold text-blue-700 break-all">{form.email}</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed mb-5">
                Please check your inbox (and spam folder) for an email from us with your download link. The link is valid for <strong>1 hour</strong>.
              </p>
              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl font-bold text-sm text-white shadow-md transition hover:scale-[1.01]"
                style={{ background: `linear-gradient(90deg, ${NAVY}, ${ACCENT})` }}
              >
                Got it, Close
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs text-gray-500 mb-5 leading-relaxed bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                📋 Please fill in your details. We'll send the download link directly to your email.
              </p>
              <div className="space-y-4">
                <FormField id="name" label="Full Name *" icon={User} placeholder="John Smith" value={form.name} onChange={handleChange} error={errors.name} />
                <FormField id="email" label="Email Address *" icon={Mail} type="email" placeholder="john@company.com" value={form.email} onChange={handleChange} error={errors.email} />
                <FormField id="companyName" label="Company Name *" icon={Building2} placeholder="Acme Corp Ltd" value={form.companyName} onChange={handleChange} error={errors.companyName} />
                <FormField id="address" label="Address *" icon={MapPin} multiline placeholder="123 Main St, City, Country" value={form.address} onChange={handleChange} error={errors.address} />
              </div>

              {submitErr && (
                <div className="mt-4 bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl px-4 py-3 flex items-center gap-2">
                  <AlertTriangle size={14} /> {submitErr}
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="mt-5 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-white font-bold text-sm shadow-lg hover:scale-[1.01] transition-all disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
                style={{ background: `linear-gradient(90deg, ${NAVY}, ${ACCENT})` }}
              >
                {submitting
                  ? <><Loader2 size={16} className="animate-spin" /> Sending…</>
                  : <><Mail size={16} /> Send Download Link to My Email</>
                }
              </button>
              <p className="text-center text-[10px] text-gray-400 mt-3">
                Your information is kept confidential and used for business purposes only.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── File Card ────────────────────────────────────────────── */
function FileRow({ sample, index, onView, onDownload }) {
  const isCSV = sample.originalName?.match(/\.(csv|txt)$/i);
  const ext = sample.originalName?.split(".").pop().toUpperCase();
  const nameWithoutExt = sample.originalName?.replace(/\.[^/.]+$/, "") || "";

  return (
    <div
      className="group relative bg-white rounded-xl border border-blue-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col"
      style={{ animation: `fadeUp ${0.15 + index * 0.04}s ease both` }}
    >
      {/* Card top accent bar */}
      <div
        className="h-1 w-full flex-shrink-0"
        style={{ background: isCSV ? `linear-gradient(90deg, #3b82f6, #60a5fa)` : `linear-gradient(90deg, #16a34a, #4ade80)` }}
      />

      {/* Card body */}
      <div className="p-3 flex flex-col flex-1">
        {/* Icon + badge row */}
        <div className="flex items-start justify-between mb-2">
          <div
            className="w-7 h-7 rounded-md flex items-center justify-center shadow-sm flex-shrink-0"
            style={{
              background: isCSV
                ? "linear-gradient(135deg, #eff6ff, #dbeafe)"
                : "linear-gradient(135deg, #f0fdf4, #dcfce7)",
              border: `1.2px solid ${isCSV ? "#bfdbfe" : "#bbf7d0"}`
            }}
          >
            {isCSV ? (
              <FileText size={13} className="text-blue-500" />
            ) : (
              <FileSpreadsheet size={13} className="text-green-600" />
            )}
          </div>

          <span
            className="text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide flex-shrink-0"
            style={{
              background: isCSV ? "#eff6ff" : "#f0fdf4",
              color: isCSV ? "#2563eb" : "#16a34a",
              border: `1px solid ${isCSV ? "#bfdbfe" : "#bbf7d0"}`
            }}
          >
            {ext}
          </span>
        </div>

        {/* File name */}
        <p
          className="text-[11px] font-bold text-gray-800 leading-snug line-clamp-2 flex-1 mb-2.5"
          title={sample.originalName}
        >
          {nameWithoutExt}
        </p>

        {/* Action buttons */}
        <div className="flex gap-1.5">
          <button
            onClick={() => onView(sample)}
            title="View Details"
            className="flex items-center justify-center w-8 h-7 rounded-lg border border-blue-200 text-blue-700 hover:bg-blue-50 transition-all cursor-pointer flex-shrink-0"
            style={{ background: LIGHT }}
          >
            <Eye size={11} />
          </button>

          <button
            onClick={() => onDownload(sample)}
            title="Download File"
            className="flex items-center justify-center w-8 h-7 rounded-lg text-white transition-all shadow-sm hover:scale-[1.02] cursor-pointer flex-shrink-0"
            style={{ background: `linear-gradient(90deg, ${NAVY}, ${ACCENT})` }}
          >
            <Download size={11} />
          </button>
        </div>
      </div>
    </div>
  );
}

const PAGE_SIZE = 15;

/* ─── Pagination Bar ─────────────────────────────────────────── */
function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push("…");
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push("…");
    pages.push(totalPages);
  }

  const btnBase = "flex items-center justify-center min-w-[36px] h-9 rounded-lg text-sm font-bold transition-all border";
  const active  = `text-white border-transparent shadow-md`;
  const normal  = "text-gray-600 border-gray-200 bg-white hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700";
  const navBtn  = "flex items-center gap-1.5 px-3 h-9 rounded-lg text-sm font-bold border transition-all";

  return (
    <div className="flex items-center justify-center gap-1.5 flex-wrap">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${navBtn} ${page === 1 ? "border-gray-100 text-gray-300 bg-white cursor-not-allowed" : "border-gray-200 bg-white text-gray-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"}`}
      >
        <span className="text-base leading-none">‹</span> Previous
      </button>

      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`ellipsis-${i}`} className="flex items-center justify-center w-9 h-9 text-gray-300 text-sm select-none">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={`${btnBase} ${p === page ? active : normal}`}
            style={p === page ? { background: `linear-gradient(135deg, ${NAVY}, ${ACCENT})` } : {}}
          >
            {p}
          </button>
        )
      )}

      <button
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className={`${navBtn} ${page === totalPages ? "border-gray-100 text-gray-300 bg-white cursor-not-allowed" : "border-gray-200 bg-white text-gray-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"}`}
      >
        Next <span className="text-base leading-none">›</span>
      </button>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────── */
export default function SamplesPage() {
  const [samples,        setSamples]        = useState([]);
  const [loadingList,    setLoadingList]    = useState(true);
  const [error,          setError]          = useState("");
  const [viewSample,     setViewSample]     = useState(null);
  const [downloadSample, setDownloadSample] = useState(null);
  const [search,         setSearch]         = useState("");
  const [page,           setPage]           = useState(1);

  useEffect(() => { fetchSamples(); }, []);

  // Reset to page 1 on search change
  useEffect(() => { setPage(1); }, [search]);

  const fetchSamples = async () => {
    try {
      setLoadingList(true);
      setError("");
      // Passes SITE_WEBSITE so only this site's samples are returned
      const res = await getAllSamples(SITE_WEBSITE);
      if (res.data.success) {
        setSamples(res.data.data);
      } else {
        setError(res.data.message || "Failed to load samples");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load samples");
    } finally {
      setLoadingList(false);
    }
  };

  const filtered    = samples.filter((s) => s.originalName?.toLowerCase().includes(search.toLowerCase()));
  const totalPages  = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated   = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="min-h-screen" style={{ background: "#f5f7ff", fontFamily: "'Outfit', 'Segoe UI', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap');
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        * { box-sizing: border-box; }
      `}</style>

      {/* Modals */}
      {viewSample && (
        <FileDetailsModal
          sample={viewSample}
          onClose={() => setViewSample(null)}
          onDownload={() => setDownloadSample(viewSample)}
        />
      )}
      {downloadSample && (
        <DownloadFormModal
          sample={downloadSample}
          onClose={() => setDownloadSample(null)}
        />
      )}

      {/* HERO */}
      <div className="relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #1e3a8a 60%, #1d4ed8 100%)` }}
      >
        <div className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "40px 40px" }}
        />
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-20"
          style={{ background: "radial-gradient(circle, #60a5fa, transparent 70%)" }} />
        <div className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #a78bfa, transparent 70%)" }} />

        <div className="relative max-w-7xl mx-auto px-6 py-16">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div style={{ animation: "fadeUp .5s ease both" }}>
              <div className="flex items-center gap-2 mb-3">
                {/* ✅ Dynamic brand name from SITE config */}
                <span className="text-blue-300 text-xs font-bold tracking-[0.2em] uppercase">{SITE.tagline}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />
                <span className="text-blue-400 text-xs">{SITE.portalLabel}</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-3">
                Sample Data<br /><span style={{ color: "#60a5fa" }}>Downloads</span>
              </h1>
              <p className="text-blue-200 text-base max-w-lg leading-relaxed">
                Browse our available business data samples and download any file — just fill in a quick form to get instant access.
              </p>
            </div>
            <div className="flex flex-col gap-3" style={{ animation: "fadeUp .6s ease both" }}>
              <StatPill icon={Database}   label="Total Samples" value={`${samples.length} files`} />
              <StatPill icon={FolderOpen} label="Formats"       value="XLSX · XLS · CSV · TXT" />
              <StatPill icon={Clock}      label="Access"        value="Instant Download" />
            </div>
          </div>
        </div>
      </div>

      {/* MAIN */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

        {/* toolbar: title + search + refresh */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <h2 className="text-lg font-extrabold text-gray-800 flex items-center gap-2 mr-auto">
            <Database size={20} className="text-blue-600" />
            Available Files
            <span className="text-sm font-normal text-gray-400 ml-1">
              ({filtered.length}{search ? ` of ${samples.length}` : ""} files)
            </span>
          </h2>

          {/* Search */}
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files…"
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-blue-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 shadow-sm transition placeholder-gray-300"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <button
            onClick={fetchSamples}
            disabled={loadingList}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-blue-200 bg-white text-blue-700 text-sm font-semibold hover:bg-blue-50 transition shadow-sm cursor-pointer"
          >
            <RefreshCw size={15} className={loadingList ? "animate-spin" : ""} /> Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
            <AlertTriangle size={16} /> {error}
          </div>
        )}

        <div
          className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden"
          style={{ minHeight: "420px" }}
        >
          {loadingList ? (
            <div className="p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-52 bg-gray-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 px-6 text-center" style={{ minHeight: "420px" }}>
              {search ? (
                <>
                  <Search size={44} className="text-blue-100 mb-4" />
                  <p className="text-base font-bold text-gray-600 mb-1">No results for "{search}"</p>
                  <p className="text-sm text-gray-400">Try a different file name or clear the search.</p>
                  <button
                    onClick={() => setSearch("")}
                    className="mt-4 px-4 py-2 rounded-xl text-sm font-bold text-blue-700 border border-blue-200 hover:bg-blue-50 transition"
                    style={{ background: LIGHT }}
                  >
                    Clear Search
                  </button>
                </>
              ) : (
                <>
                  <FolderOpen size={48} className="text-blue-200 mb-4" />
                  <p className="text-base font-bold text-gray-600 mb-1">No samples available yet</p>
                  <p className="text-sm text-gray-400">Check back later or contact an admin</p>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {paginated.map((sample, i) => (
                  <FileRow
                    key={sample.id}
                    sample={sample}
                    index={i}
                    onView={(s) => setViewSample(s)}
                    onDownload={(s) => setDownloadSample(s)}
                  />
                ))}
              </div>

              <div className="px-5 py-4 border-t border-gray-100 bg-gray-50 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
                <p className="text-xs text-gray-400 flex-shrink-0">
                  Showing{" "}
                  <strong className="text-gray-600">{(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)}</strong>
                  {" "}of{" "}
                  <strong className="text-gray-600">{filtered.length}</strong> files
                  {search && <span className="text-blue-500 ml-1">(filtered)</span>}
                </p>

                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}