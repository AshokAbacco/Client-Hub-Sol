import { useState, useEffect, useRef } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

/* ─── MODAL WRAPPER (matches User.jsx style) ─────────────── */
function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-[1000] backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`bg-white rounded-2xl ${
            wide ? "w-[88%] max-w-[1000px]" : "w-[95%] max-w-[700px]"
        } shadow-2xl animate-slide-in overflow-hidden flex flex-col`}
        style={{ maxHeight: "110vh" }}
        >
        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-slate-100 bg-gradient-to-br from-slate-900/5 to-indigo-500/5 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-900 to-blue-600 flex items-center justify-center text-white">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </div>
            <span className="font-extrabold text-base text-slate-900">{title}</span>
          </div>
          <button
            className="w-8 h-8 rounded-lg bg-slate-100 border-0 cursor-pointer text-slate-500 flex items-center justify-center transition-all hover:bg-slate-200"
            onClick={onClose}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ─── TOOLBAR BUTTON ─────────────────────────────────────── */
function ToolBtn({ title, onClick, active, children }) {
  return (
    <button
      title={title}
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold cursor-pointer border transition-all
        ${active
          ? "bg-indigo-600 text-white border-indigo-600"
          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
        }`}
    >
      {children}
    </button>
  );
}

/* ─── SEND MAIL MODAL ────────────────────────────────────── */
export default function SendMail({ user, onClose }) {
  const editorRef = useRef(null);
  const [subject, setSubject] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [activeFormats, setActiveFormats] = useState({});

  /* Website → From email map (matches .env) */
  const FROM_MAP = {
    IBS: "info@ibsoln.com",
    CHS: "info@clienthubsolutions.com",
    WCL: "info@worldconnectleads.com",
  };

  const website = user?.website || "IBS";
  const fromEmail = FROM_MAP[website] || FROM_MAP.IBS;
  const toEmail = user?.email || "";
  const toName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim();

  /* ── Rich text commands ── */
  const exec = (cmd, value = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    updateFormats();
  };

  const updateFormats = () => {
    setActiveFormats({
      bold:          document.queryCommandState("bold"),
      italic:        document.queryCommandState("italic"),
      underline:     document.queryCommandState("underline"),
      insertUnorderedList: document.queryCommandState("insertUnorderedList"),
      insertOrderedList:   document.queryCommandState("insertOrderedList"),
    });
  };

  const insertLink = () => {
    const url = window.prompt("Enter URL:", "https://");
    if (url) exec("createLink", url);
  };

  /* ── Send ── */
  const handleSend = async () => {
    const html = editorRef.current?.innerHTML || "";
    const text = editorRef.current?.innerText || "";
    if (!subject.trim()) { setError("Please enter a subject."); return; }
    if (!text.trim())    { setError("Message body cannot be empty."); return; }

    setSending(true); setError("");
    try {
      await axios.post(
        `${API}/mail/send`,
        { toEmail, toName, fromEmail, subject, html, website },
        authHeader()
      );
      setSent(true);
    } catch (e) {
      setError(e?.response?.data?.message || "Failed to send email. Please try again.");
    } finally {
      setSending(false);
    }
  };

  /* ── Success screen ── */
  if (sent) {
    return (
      <Modal title="Send Email" className="max-w-[540px]" onClose={onClose}>
        <div className="p-10 flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-green-50 border-2 border-green-200 flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <p className="text-slate-900 text-lg font-extrabold text-center">Email Sent!</p>
          <p className="text-slate-500 text-sm text-center">
            Your message was sent to <strong className="text-slate-800">{toEmail}</strong>
          </p>
          <button
            className="mt-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-slate-900 to-blue-600 text-white text-sm font-bold border-0 cursor-pointer shadow-lg"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="Send Email" onClose={onClose} wide>
      <div className="flex flex-col overflow-hidden" style={{ maxHeight: "calc(102vh - 92px)" }}>
        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-7 py-5 flex flex-col gap-4">

          {/* From / To row */}
          <div className="grid grid-cols-2 gap-3.5">
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">From</span>
              <div className="flex items-center gap-2 px-3.5 py-2.5 border-[1.5px] border-slate-200 rounded-xl bg-slate-50 text-sm text-slate-500">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <span className="font-semibold text-slate-700">{fromEmail}</span>
                <span
                  className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{
                    background: website === "IBS" ? "#e8edf8" : website === "CHS" ? "#ecfdf5" : "#fffbeb",
                    color: website === "IBS" ? "#0f1f5c" : website === "CHS" ? "#047857" : "#b45309",
                  }}
                >
                  {website}
                </span>
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">To</span>
              <div className="flex items-center gap-2 px-3.5 py-2.5 border-[1.5px] border-indigo-200 rounded-xl bg-indigo-50 text-sm">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-slate-900 to-blue-600 flex items-center justify-center text-white text-[10px] font-extrabold flex-shrink-0">
                  {(user?.firstName?.[0] || "?").toUpperCase()}
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="font-bold text-slate-900 text-xs">{toName}</span>
                  <span className="text-indigo-500 text-[11px]">{toEmail}</span>
                </div>
              </div>
            </label>
          </div>

          {/* Subject */}
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">Subject</span>
            <input
              className="px-3.5 py-2.5 border-[1.5px] border-slate-200 rounded-xl text-sm font-sans outline-none text-slate-800 bg-slate-50 focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all"
              placeholder="Enter email subject…"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </label>

          {/* Rich text editor */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">Message</span>

            {/* Toolbar */}
            <div className="flex items-center gap-1 flex-wrap px-3 py-2 border-[1.5px] border-slate-200 border-b-0 rounded-t-xl bg-slate-50">
              <ToolBtn title="Bold" active={activeFormats.bold} onClick={() => exec("bold")}>
                <strong>B</strong>
              </ToolBtn>
              <ToolBtn title="Italic" active={activeFormats.italic} onClick={() => exec("italic")}>
                <em>I</em>
              </ToolBtn>
              <ToolBtn title="Underline" active={activeFormats.underline} onClick={() => exec("underline")}>
                <span style={{ textDecoration: "underline" }}>U</span>
              </ToolBtn>

              <div className="w-px h-5 bg-slate-200 mx-0.5" />

              <ToolBtn title="Bullet List" active={activeFormats.insertUnorderedList} onClick={() => exec("insertUnorderedList")}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" />
                  <circle cx="4" cy="6" r="1.5" fill="currentColor" /><circle cx="4" cy="12" r="1.5" fill="currentColor" /><circle cx="4" cy="18" r="1.5" fill="currentColor" />
                </svg>
              </ToolBtn>
              <ToolBtn title="Numbered List" active={activeFormats.insertOrderedList} onClick={() => exec("insertOrderedList")}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" />
                  <text x="1" y="8" fontSize="7" fill="currentColor" stroke="none" fontWeight="bold">1</text>
                  <text x="1" y="14" fontSize="7" fill="currentColor" stroke="none" fontWeight="bold">2</text>
                  <text x="1" y="20" fontSize="7" fill="currentColor" stroke="none" fontWeight="bold">3</text>
                </svg>
              </ToolBtn>

              <div className="w-px h-5 bg-slate-200 mx-0.5" />

              <ToolBtn title="Insert Link" onClick={insertLink}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              </ToolBtn>

              <div className="w-px h-5 bg-slate-200 mx-0.5" />

              {/* Font size */}
              <select
                className="h-8 px-2 rounded-lg border-[1.5px] border-slate-200 bg-white text-slate-600 text-xs font-semibold outline-none cursor-pointer"
                onChange={(e) => exec("fontSize", e.target.value)}
                defaultValue=""
              >
                <option value="" disabled>Size</option>
                <option value="1">Small</option>
                <option value="3">Normal</option>
                <option value="5">Large</option>
                <option value="7">Huge</option>
              </select>

              {/* Text color */}
              <label title="Text Color" className="w-8 h-8 rounded-lg border-[1.5px] border-slate-200 bg-white flex items-center justify-center cursor-pointer hover:bg-slate-100 transition-all">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <text x="4" y="17" fontSize="14" fontWeight="bold" fill="currentColor" stroke="none">A</text>
                  <rect x="3" y="19" width="18" height="3" rx="1" fill="#6366f1" stroke="none" />
                </svg>
                <input type="color" className="sr-only" onChange={(e) => exec("foreColor", e.target.value)} />
              </label>

              <div className="w-px h-5 bg-slate-200 mx-0.5" />

              {/* Alignment */}
              <ToolBtn title="Align Left" onClick={() => exec("justifyLeft")}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="18" y2="18" />
                </svg>
              </ToolBtn>
              <ToolBtn title="Align Center" onClick={() => exec("justifyCenter")}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="3" y1="6" x2="21" y2="6" /><line x1="6" y1="12" x2="18" y2="12" /><line x1="4" y1="18" x2="20" y2="18" />
                </svg>
              </ToolBtn>
              <ToolBtn title="Align Right" onClick={() => exec("justifyRight")}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="3" y1="6" x2="21" y2="6" /><line x1="9" y1="12" x2="21" y2="12" /><line x1="6" y1="18" x2="21" y2="18" />
                </svg>
              </ToolBtn>

              <div className="w-px h-5 bg-slate-200 mx-0.5" />

              {/* Clear formatting */}
              <ToolBtn title="Clear Formatting" onClick={() => exec("removeFormat")}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M4 7h16" /><path d="M10 11l-2 6" /><path d="M14 11l2 6" />
                  <line x1="18" y1="3" x2="6" y2="21" strokeOpacity=".4" />
                </svg>
              </ToolBtn>
            </div>

            {/* Editable area */}
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onKeyUp={updateFormats}
              onMouseUp={updateFormats}
              onSelect={updateFormats}
              className="min-h-[220px] px-4 py-3.5 border-[1.5px] border-slate-200 rounded-b-xl text-sm text-slate-800 outline-none focus:border-indigo-500 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)] transition-all bg-white leading-relaxed"
              style={{ fontFamily: "inherit" }}
              data-placeholder="Write your message here…"
            />

            <style>{`
              [contenteditable]:empty:before {
                content: attr(data-placeholder);
                color: #94a3b8;
                pointer-events: none;
              }
            `}</style>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-[10px_14px] text-red-600 text-sm font-medium flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}
        </div>

        {/* Footer — fixed at bottom */}
        <div className="flex items-center justify-between px-7 py-4 border-t border-slate-100 bg-slate-50 flex-shrink-0">
          <p className="text-[11px] text-slate-400 font-medium">
            Sending as <span className="font-bold text-slate-600">{fromEmail}</span>
          </p>
          <div className="flex gap-2.5">
            <button
              className="px-5 py-2.5 rounded-xl border-[1.5px] border-slate-200 bg-white text-slate-700 text-sm font-semibold cursor-pointer hover:bg-slate-50 transition-all"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              className={`px-6 py-2.5 rounded-xl border-0 bg-gradient-to-r from-slate-900 to-blue-600 text-white text-sm font-bold cursor-pointer shadow-lg transition-all flex items-center gap-2 ${
                sending ? "opacity-70 cursor-not-allowed" : "hover:shadow-xl"
              }`}
              onClick={handleSend}
              disabled={sending}
            >
              {sending ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />
                  Sending…
                </>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                  Send Email
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}