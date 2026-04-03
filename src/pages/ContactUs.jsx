import { useState } from "react";
import { MapPin, Phone, Mail, Clock, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "",
    phone: "", company: "", service: "", message: "",
  });
  const [formStatus, setFormStatus] = useState("idle"); // idle | loading | success | error
  const [errors, setErrors] = useState({});

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "First name is required";
    if (!form.email.trim()) {
      e.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = "Enter a valid email address";
    }
    if (!form.message.trim()) e.message = "Message is required";
    return e;
  };

  const handleSubmit = async () => {
    const ve = validate();
    if (Object.keys(ve).length) {
      setErrors(ve);
      return;
    }
    setErrors({});
    setFormStatus("loading");

    try {
      const fd = new FormData();
      fd.append("name", `${form.firstName} ${form.lastName}`.trim());
      fd.append("email", form.email);
      if (form.phone) fd.append("phone", form.phone);
      if (form.company) fd.append("company", form.company);
      if (form.service) fd.append("service", form.service);
      fd.append("message", form.message);
      fd.append("_subject", `New Contact Inquiry from ${form.firstName} ${form.lastName}`);
      fd.append("_captcha", "false");
      fd.append("_template", "table");

      const res = await fetch("https://formsubmit.co/sales@clienthubsolution.com", {
        method: "POST",
        body: fd,
      });

      if (res.ok) {
        setFormStatus("success");
        setForm({ firstName: "", lastName: "", email: "", phone: "", company: "", service: "", message: "" });
      } else {
        setFormStatus("error");
      }
    } catch {
      setFormStatus("error");
    }
  };

  const inp = {
    width: "100%", border: "1px solid #e2e8f0", borderRadius: 8,
    padding: "10px 14px", fontSize: 13, color: "#1e293b",
    outline: "none", fontFamily: "inherit", background: "#fff",
    transition: "border 0.2s, box-shadow 0.2s",
  };

  const errInp = { ...inp, border: "1px solid #fca5a5" };

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif", minHeight: "100vh", background: "#f1f5f9" }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />

      {/* Top accent bar */}
      <div />

      {/* Hero */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e8f0fe", padding: "48px 24px", textAlign: "center" }}>
        <span style={{ display: "inline-block", background: "#eff6ff", color: "#2563eb", fontSize: 11, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", padding: "4px 12px", borderRadius: 999, marginBottom: 16 }}>
          Contact Us
        </span>
        <h1 style={{ fontSize: "clamp(26px, 4vw, 40px)", fontWeight: 700, color: "#0f172a", letterSpacing: "-0.025em", marginBottom: 10 }}>
          How can we help you?
        </h1>
        <p style={{ fontSize: 15, color: "#64748b", maxWidth: 400, margin: "0 auto", lineHeight: 1.7 }}>
          Send us a message and our team will get back to you within 24 hours.
        </p>
      </div>

      <div style={{ maxWidth: 1060, margin: "0 auto", padding: "32px 20px 60px" }}>

        {/* Info cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 12, marginBottom: 24 }}>
          {[
            { icon: <MapPin size={17} color="#2563eb" />, label: "Address", text: "3559 Silverside Rd, Suite 350\nWilmington, DE 19810 USA" },
            { icon: <Phone size={17} color="#2563eb" />, label: "Phone", isPhone: true },
            { icon: <Mail size={17} color="#2563eb" />, label: "Email", text: "sales@clienthubsolution.com", link: "mailto:sales@clienthubsolution.com" },
            // { icon: <Clock size={17} color="#2563eb" />, label: "Hours", text: "Mon–Fri 9AM–6PM\nSat 10AM–4PM" },
          ].map((c, i) => (
            <div key={i} style={{ background: "#fff", border: "1px solid #e8f0fe", borderRadius: 12, padding: "18px 16px", display: "flex", gap: 12, alignItems: "flex-start" }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {c.icon}
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>{c.label}</p>
                {c.isPhone ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <a href="tel:+13025202330" style={{ fontSize: 13, color: "#334155", textDecoration: "none", display: "flex", alignItems: "center", gap: 6, lineHeight: 1.5 }}>
                      <span>+1 302-520-2330</span>
                      <span style={{ fontSize: 10, background: "#eff6ff", color: "#2563eb", borderRadius: 4, padding: "1px 6px", fontWeight: 600 }}>CALL</span>
                    </a>
                    <a href="https://wa.me/12027738903" target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: "#334155", textDecoration: "none", display: "flex", alignItems: "center", gap: 6, lineHeight: 1.5 }}>
                      <span>+1 202-773-8903</span>
                      <span style={{ fontSize: 10, background: "#dcfce7", color: "#16a34a", borderRadius: 4, padding: "1px 6px", fontWeight: 600 }}>WHATSAPP</span>
                    </a>
                  </div>
                ) : c.link
                  ? <a href={c.link} style={{ fontSize: 13, color: "#2563eb", textDecoration: "none", wordBreak: "break-all", lineHeight: 1.5 }}>{c.text}</a>
                  : <p style={{ fontSize: 13, color: "#334155", lineHeight: 1.6, whiteSpace: "pre-line" }}>{c.text}</p>}
              </div>
            </div>
          ))}
        </div>

        {/* Form + sidebar */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 16 }}>

          {/* Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ background: "linear-gradient(160deg, #1d4ed8 0%, #2563eb 100%)", borderRadius: 14, padding: "28px 22px", color: "#fff" }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: "#93c5fd", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Response Time</p>
              <p style={{ fontSize: 36, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1 }}>24h</p>
              <p style={{ fontSize: 13, color: "#bfdbfe", marginTop: 6, fontWeight: 300, lineHeight: 1.6 }}>We respond on all business days</p>
            </div>
            <div style={{ background: "#fff", border: "1px solid #e8f0fe", borderRadius: 14, padding: "22px 20px" }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>Follow Us</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                  <button key={i} style={{ width: 36, height: 36, borderRadius: 8, border: "1px solid #e2e8f0", background: "#f8faff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon size={14} color="#2563eb" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Form card */}
          <div style={{ background: "#fff", border: "1px solid #e8f0fe", borderRadius: 14, padding: "28px 26px" }}>

            {/* Success state */}
            {formStatus === "success" ? (
              <div style={{ textAlign: "center", padding: "40px 20px" }}>
                <div style={{ width: 56, height: 56, background: "#22c55e", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                  <svg width="28" height="28" fill="none" stroke="#fff" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", marginBottom: 8 }}>Thank You!</h3>
                <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.7, marginBottom: 20 }}>
                  Your message has been sent successfully. We'll get back to you within 24 hours.
                </p>
                <button onClick={() => setFormStatus("idle")}
                  style={{ background: "none", border: "none", color: "#2563eb", fontSize: 13, fontWeight: 500, cursor: "pointer", textDecoration: "underline" }}>
                  Send another message
                </button>
              </div>
            ) : (
              <>
                <h2 style={{ fontSize: 17, fontWeight: 700, color: "#0f172a", marginBottom: 4 }}>Send us a message</h2>
                <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 22, lineHeight: 1.6 }}>Fill in the form below and we'll be in touch shortly.</p>

                {/* Name row */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                  <div>
                    <input value={form.firstName} onChange={(e) => update("firstName", e.target.value)}
                      placeholder="First Name *" style={errors.firstName ? errInp : inp} />
                    {errors.firstName && <p style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>⚠ {errors.firstName}</p>}
                  </div>
                  <input value={form.lastName} onChange={(e) => update("lastName", e.target.value)}
                    placeholder="Last Name" style={inp} />
                </div>

                {/* Email + Phone */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                  <div>
                    <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)}
                      placeholder="Email Address *" style={errors.email ? errInp : inp} />
                    {errors.email && <p style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>⚠ {errors.email}</p>}
                  </div>
                  <input value={form.phone} onChange={(e) => update("phone", e.target.value)}
                    placeholder="Phone Number" style={inp} />
                </div>

                {/* Company */}
                <input value={form.company} onChange={(e) => update("company", e.target.value)}
                  placeholder="Company Name" style={{ ...inp, marginBottom: 10 }} />

                {/* Message */}
                <div style={{ marginBottom: 4 }}>
                  <textarea value={form.message} onChange={(e) => update("message", e.target.value)}
                    placeholder="Your Message *" rows={4}
                    style={{ ...(errors.message ? errInp : inp), resize: "none", lineHeight: 1.6 }} />
                  {errors.message && <p style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>⚠ {errors.message}</p>}
                </div>

                {/* API error */}
                {formStatus === "error" && (
                  <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 8, padding: "10px 14px", marginBottom: 10 }}>
                    <p style={{ fontSize: 13, color: "#dc2626" }}>Something went wrong. Please try again or email us directly.</p>
                  </div>
                )}

                {/* Submit */}
                <button onClick={handleSubmit} disabled={formStatus === "loading"}
                  style={{
                    width: "100%", marginTop: 12, padding: "13px 0", borderRadius: 9, border: "none",
                    cursor: formStatus === "loading" ? "not-allowed" : "pointer",
                    fontFamily: "inherit", fontSize: 14, fontWeight: 600,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    background: "#2563eb", color: "#fff", opacity: formStatus === "loading" ? 0.7 : 1,
                    boxShadow: "0 4px 16px rgba(37,99,235,0.25)", transition: "all 0.2s",
                  }}>
                  {formStatus === "loading" ? (
                    <>
                      <svg style={{ animation: "spin 1s linear infinite" }} width="16" height="16" fill="none" viewBox="0 0 24 24">
                        <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="#fff" strokeWidth="4" />
                        <path style={{ opacity: 0.75 }} fill="#fff" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Sending...
                    </>
                  ) : "SUBMIT"}
                </button>
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              </>
            )}
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: 13, color: "#94a3b8", paddingTop: 28 }}>
          Or email us directly at{" "}
          <a href="mailto:sales@clienthubsolution.com" style={{ color: "#2563eb", fontWeight: 500, textDecoration: "none" }}>
            sales@clienthubsolution.com
          </a>
        </p>
      </div>
    </div>
  );
}