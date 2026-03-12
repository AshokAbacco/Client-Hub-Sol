import React from "react";
import {
  CheckCircle2,
  Users,
  Database,
  Star,
  RefreshCw,
  UserCheck,
  BarChart3,
  Cpu,
  ListChecks,
  UserCog,
  ArrowRight,
  Layers,
  ShieldCheck,
} from "lucide-react";

/* ─── Global Styles ─────────────────────────────────────── */
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

  * { box-sizing: border-box; }
  body { font-family: 'DM Sans', sans-serif; background: #f4f7fb; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(22px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50%      { transform: translateY(-10px); }
  }
  @keyframes pulse-ring {
    0%   { transform: scale(1);    opacity: 0.35; }
    50%  { transform: scale(1.08); opacity: 0.12; }
    100% { transform: scale(1);    opacity: 0.35; }
  }
  @keyframes marquee {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
  }

  .anim-fade-up { animation: fadeUp 0.7s ease both; }
  .anim-float   { animation: float 4s ease-in-out infinite; }

  .card-hover {
    transition: transform 0.25s ease, box-shadow 0.25s ease;
  }
  .card-hover:hover {
    transform: translateY(-5px);
    box-shadow: 0 24px 64px rgba(37, 99, 235, 0.12);
  }

  .btn-primary {
    display: inline-flex; align-items: center; gap: 8px;
    background: #2563eb; color: #fff;
    font-family: 'Sora', sans-serif; font-weight: 600;
    font-size: 13px; letter-spacing: 0.04em;
    padding: 13px 28px; border-radius: 100px;
    border: 2px solid #2563eb; cursor: pointer;
    transition: background 0.2s, color 0.2s, transform 0.15s;
    text-decoration: none;
  }
  .btn-primary:hover {
    background: #1d4ed8; border-color: #1d4ed8;
    transform: translateY(-1px);
  }

  .btn-outline {
    display: inline-flex; align-items: center; gap: 8px;
    background: transparent; color: #fff;
    font-family: 'Sora', sans-serif; font-weight: 600;
    font-size: 13px; letter-spacing: 0.04em;
    padding: 13px 28px; border-radius: 100px;
    border: 2px solid rgba(255,255,255,0.35); cursor: pointer;
    transition: background 0.2s, border-color 0.2s, transform 0.15s;
    text-decoration: none;
  }
  .btn-outline:hover {
    background: rgba(255,255,255,0.12);
    border-color: rgba(255,255,255,0.7);
    transform: translateY(-1px);
  }

  .btn-white {
    display: inline-flex; align-items: center; gap: 8px;
    background: #fff; color: #2563eb;
    font-family: 'Sora', sans-serif; font-weight: 700;
    font-size: 13px; letter-spacing: 0.04em;
    padding: 13px 28px; border-radius: 100px;
    border: none; cursor: pointer;
    transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
    text-decoration: none;
  }
  .btn-white:hover {
    background: #eff6ff;
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.12);
  }

  .section-tag {
    display: inline-flex; align-items: center; gap: 6px;
    font-family: 'Sora', sans-serif; font-size: 11px;
    font-weight: 700; letter-spacing: 0.1em;
    text-transform: uppercase; color: #2563eb;
    padding: 6px 14px; border: 1.5px solid #bfdbfe;
    border-radius: 100px; background: #eff6ff;
    margin-bottom: 16px;
  }

  .section-heading {
    font-family: 'Sora', sans-serif;
    font-size: clamp(28px, 4vw, 44px);
    font-weight: 800; color: #0f172a;
    line-height: 1.15; letter-spacing: -0.02em;
  }

  .section-sub {
    font-size: 16px; color: #64748b;
    line-height: 1.75; font-weight: 300;
  }

  .blue-divider {
    width: 40px; height: 3px;
    background: #2563eb; border-radius: 2px;
    margin-bottom: 18px;
  }
`;

/* ─── Helpers ─────────────────────────────────────────── */
const CheckItem = ({ label }) => (
  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
    <CheckCircle2
      style={{ width: 16, height: 16, color: "#2563eb", flexShrink: 0, marginTop: 3 }}
    />
    <span style={{ fontSize: 14, color: "#334155", lineHeight: 1.55 }}>{label}</span>
  </div>
);
const DotItem = ({ label }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <div
      style={{ width: 7, height: 7, borderRadius: "50%", background: "#2563eb", flexShrink: 0 }}
    />
    <span style={{ fontSize: 14, color: "#374151", lineHeight: 1.55 }}>
      {label}
    </span>
  </div>
);

const StatBadge = ({ value, label }) => (
  <div
    style={{
      background: "rgba(255,255,255,0.12)",
      border: "1.5px solid rgba(255,255,255,0.18)",
      borderRadius: 16,
      padding: "18px 22px",
      display: "flex",
      flexDirection: "column",
      gap: 4,
    }}
  >
    <span
      style={{
        fontFamily: "'Sora', sans-serif",
        fontSize: 26,
        fontWeight: 800,
        color: "#fff",
        letterSpacing: "-0.03em",
        lineHeight: 1,
      }}
    >
      {value}
    </span>
    <span style={{ fontSize: 12, color: "#93c5fd", fontWeight: 400 }}>{label}</span>
  </div>
);

/* ═══════════════════════════════════════
   HOME PAGE
═══════════════════════════════════════ */
export default function Home() {
  const whyCards = [
    { Icon: Users,     title: "Trusted by 878 Marketers",       desc: "More than half of all marketers in the US have benefited from our data-driven solutions for their businesses." },
    { Icon: Database,  title: "480 Million B2B Contacts",        desc: "With our extensive database you get a reliable resource for enhancing your marketing efforts." },
    { Icon: Star,      title: "20K+ Customers Served",           desc: "Our solutions are trusted by companies globally for building stable customer relationships." },
    { Icon: RefreshCw, title: "85% Customer Retention Rate",     desc: "We understand the importance of quality data and work hard for retaining every satisfied customer." },
    { Icon: UserCheck, title: "250+ Data Experts",               desc: "Our team of 250+ experts ensures the authenticity and accuracy of every single record." },
    { Icon: BarChart3, title: "80+ Specialized Segments",        desc: "Segmented data to target your prospects using a variety of standard criteria." },
  ];

  const techInsights = [
    "Hardware", "Productivity Solutions",
    "Managed IT", "Enterprise Resource Planning (ERP)",
    "CRM Solutions", "Cloud Services",
  ];

  const listCriteria = [
    "Company Size", "Job Industry",
    "SIC Code", "Revenue Size",
    "Technology", "NAICS Code",
  ];

  const profilingItems = [
    "Financial Information", "Educational Details",
    "Social Media Handles", "Employment Details",
    "Technology Used", "Geographical Details",
    "Organisational Details", "Decision-Maker Info",
  ];

  return (
    <>
      <style>{globalStyles}</style>
      <div style={{ fontFamily: "'DM Sans', sans-serif", overflowX: "hidden" }}>

        {/* ══ HERO ══ */}
        <section
          style={{
            background: "linear-gradient(135deg, #0133da 0%, #2563eb 55%, #3b82f6 100%)",
            padding: "88px 24px 80px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {[400, 620, 840].map((s, i) => (
            <div key={i} style={{
              position: "absolute", width: s, height: s, borderRadius: "50%",
              border: "1px solid rgba(255, 255, 255, 0.27)",
              top: `calc(50% - ${s / 2}px)`, right: -(s / 3),
              pointerEvents: "none",
            }} />
          ))}

          <div style={{ maxWidth: 1200, margin: "auto", position: "relative", zIndex: 1 }}>
            <div className="anim-fade-up">
              <div
                className="section-tag"
                style={{
                  background: "rgba(255,255,255,0.12)",
                  border: "1.5px solid rgba(255,255,255,0.2)",
                  color: "#fff",
                }}
              >
                <ShieldCheck style={{ width: 11, height: 11 }} />
                Trusted B2B Data Intelligence
              </div>

              <h1
                style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: "clamp(36px, 5.5vw, 60px)",
                  fontWeight: 800, color: "#fff",
                  lineHeight: 1.12, letterSpacing: "-0.025em",
                  marginBottom: 22, maxWidth: 700,
                }}
              >
                Empower Your Business<br />
                with <span style={{ color: "#bfdbfe" }}>Accurate Data</span>
              </h1>

              <p
                style={{
                  fontSize: 17, color: "rgba(255,255,255,0.72)",
                  lineHeight: 1.75, maxWidth: 500,
                  marginBottom: 40, fontWeight: 300,
                }}
              >
                Unlock the full potential of your business with our comprehensive
                database solutions. 480M+ verified B2B contacts at your fingertips.
              </p>

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 56 }}>
                <a href="/contact" className="btn-white">
                  Get Started <ArrowRight style={{ width: 15, height: 15 }} />
                </a>
                <a href="/about" className="btn-outline">Learn More</a>
              </div>

              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                <StatBadge value="480M+" label="Verified B2B Contacts" />
                <StatBadge value="85%"   label="Customer Retention" />
                <StatBadge value="20K+"  label="Customers Served" />
              </div>
            </div>
          </div>
        </section>

        {/* ══ TICKER ══ */}
        <div
          style={{
            background: "#1e3a8a", padding: "13px 0",
            overflow: "hidden", whiteSpace: "nowrap",
            borderTop: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div style={{ display: "inline-flex", gap: 48, animation: "marquee 20s linear infinite" }}>
            {[...Array(2)].flatMap((_, rep) =>
              ["B2B Data", "480M Contacts", "85% Retention", "250+ Experts", "20K+ Clients", "80+ Segments"]
                .map((t, i) => (
                  <span
                    key={`${rep}-${i}`}
                    style={{
                      fontFamily: "'Sora', sans-serif", fontSize: 11,
                      fontWeight: 700, letterSpacing: "0.1em",
                      textTransform: "uppercase", color: "#93c5fd",
                    }}
                  >
                    {t} <span style={{ opacity: 0.3, marginLeft: 20 }}>✦</span>
                  </span>
                ))
            )}
          </div>
        </div>

        {/* ══ WHY CHOOSE US ══ */}
        <section id="why" style={{ background: "#fff", padding: "96px 24px" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 60 }}>
              <div className="section-tag" style={{ display: "inline-flex" }}>Why Choose Us</div>
              <div className="blue-divider" style={{ margin: "0 auto 20px" }} />
              <h2 className="section-heading" style={{ marginBottom: 16 }}>
                Data-Driven Results<br />You Can Trust
              </h2>
              <p className="section-sub" style={{ maxWidth: 500, margin: "0 auto" }}>
                The industry's most reliable B2B data infrastructure — built for scale, precision, and growth.
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: 22,
              }}
            >
              {whyCards.map(({ Icon, title, desc }) => (
                <div
                  key={title}
                  className="card-hover"
                  style={{
                    background: "#f8faff",
                    border: "1.5px solid #e2e8f0",
                    borderRadius: 20,
                    padding: "28px 28px 32px",
                    position: "relative",
                    overflow: "hidden",
                    cursor: "default",
                  }}
                >
                  <div style={{
                    position: "absolute", top: 0, left: 28, right: 28, height: 3,
                    background: "linear-gradient(90deg, #2563eb, #60a5fa)",
                    borderRadius: "0 0 3px 3px",
                  }} />
                  <div style={{
                    width: 46, height: 46, borderRadius: 13,
                    background: "linear-gradient(135deg, #2563eb, #3b82f6)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: 20,
                    boxShadow: "0 8px 20px rgba(37,99,235,0.25)",
                  }}>
                    <Icon style={{ width: 20, height: 20, color: "#fff" }} />
                  </div>
                  <h3 style={{
                    fontFamily: "'Sora', sans-serif",
                    fontSize: 15, fontWeight: 700, color: "#0f172a",
                    marginBottom: 10, lineHeight: 1.4,
                  }}>
                    {title}
                  </h3>
                  <p style={{ fontSize: 13.5, color: "#64748b", lineHeight: 1.65 }}>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══ TECHNOLOGY INSIGHTS ══ */}
        <section style={{ background: "#f4f7fb", padding: "96px 24px" }}>
          <div style={{
            maxWidth: 1200, margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 80, alignItems: "center",
          }}>
            <div style={{ display: "flex", justifyContent: "center" }} className="anim-float">
              <div style={{
                width: 280, height: 280, borderRadius: 32,
                background: "linear-gradient(135deg, #1e40af, #3b82f6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                position: "relative",
                boxShadow: "0 40px 80px rgba(37,99,235,0.28)",
              }}>
                {[1, 2, 3].map((r) => (
                  <div key={r} style={{
                    position: "absolute",
                    inset: -(r * 20), borderRadius: 32 + r * 10,
                    border: `1px solid rgba(96,165,250,${0.18 - r * 0.04})`,
                    animation: `pulse-ring ${2 + r * 0.5}s ease-in-out infinite`,
                    animationDelay: `${r * 0.3}s`,
                  }} />
                ))}
                <div style={{ textAlign: "center", zIndex: 1 }}>
                  <Cpu style={{ width: 56, height: 56, color: "#bfdbfe", marginBottom: 14 }} />
                  <div style={{
                    fontFamily: "'Sora', sans-serif", fontSize: 12,
                    fontWeight: 700, color: "rgba(255,255,255,0.5)",
                    letterSpacing: "0.12em", textTransform: "uppercase",
                  }}>
                    Tech Intelligence
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="section-tag">Technology Insights</div>
              <div className="blue-divider" />
              <h2 className="section-heading" style={{ marginBottom: 20 }}>
                AI-Powered<br />Technology Data
              </h2>
              <p className="section-sub" style={{ marginBottom: 32 }}>
                Our exclusive technology uses AI to verify contact details across key verticals — helping you channel marketing strategies to discover new opportunities.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px", marginBottom: 36 }}>
                {techInsights.map((t) => <CheckItem key={t} label={t} />)}
              </div>
              
            </div>
          </div>
        </section>

        {/* ══ CUSTOM LIST BUILDING ══ */}
        <section style={{ background: "#fff", padding: "96px 24px" }}>
          <div style={{
            maxWidth: 1200, margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 80, alignItems: "center",
          }}>
            <div>
              <div
                className="section-tag"
                style={{ background: "#eff6ff", border: "1.5px solid #dbeafe", color: "#1e40af" }}
              >
                <ListChecks style={{ width: 11, height: 11 }} />
                Custom List Building
              </div>
              <div style={{ width: 40, height: 3, background: "#2563eb", borderRadius: 2, marginBottom: 20 }} />
              <h2 className="section-heading" style={{ color: "#111827", marginBottom: 20 }}>
                Lists Tailored<br />Exactly for You
              </h2>
              <p className="section-sub" style={{ color: "#4b5563", marginBottom: 12 }}>
                Approaches that work for one set of clients may not yield the same results for another.
              </p>
              <p className="section-sub" style={{ color: "#4b5563", marginBottom: 36 }}>
                We deliver customised lists built to your preferences — optimising campaign effectiveness across a variety of standard criteria.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px", marginBottom: 40, color: "#4b5563" }}>
                {listCriteria.map((label) => <DotItem key={label} label={label} />)}
              </div>
              <a href="#" className="btn-primary">
                Explore List Building <ArrowRight style={{ width: 15, height: 15 }} />
              </a>
            </div>

            <div style={{ display: "flex", justifyContent: "center" }}>
              <div style={{
                width: 300, height: 300, borderRadius: 32,
                background: "#f9fafb", border: "1.5px solid #e5e7eb",
                display: "flex", alignItems: "center", justifyContent: "center",
                position: "relative",
              }}>
                {[
                  { top: 32, left: 32 }, { top: 32, right: 32 },
                  { bottom: 32, left: 32 }, { bottom: 32, right: 32 },
                ].map((pos, i) => (
                  <div key={i} style={{
                    position: "absolute", width: 46, height: 46, borderRadius: 13,
                    background: "#fff", border: "1.5px solid #e5e7eb",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    ...pos,
                  }}>
                    <Layers style={{ width: 18, height: 18, color: "#2563eb" }} />
                  </div>
                ))}
                <div style={{ position: "absolute", inset: 76, border: "1px solid #dbeafe", borderRadius: 16 }} />
                <div style={{
                  width: 80, height: 80, borderRadius: "50%",
                  background: "linear-gradient(135deg, #60a5fa, #2563eb)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 0 30px rgba(37,99,235,0.25)",
                }}>
                  <Database style={{ width: 32, height: 32, color: "#fff" }} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══ ACCOUNT PROFILING ══ */}
        <section style={{ background: "#fff", padding: "96px 24px" }}>
          <div style={{
            maxWidth: 1400, margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 80, alignItems: "center",
          }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div style={{ position: "relative", width: 280, height: 280 }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{
                    position: "absolute",
                    inset: -(i * 30), borderRadius: "50%",
                    border: `1.5px solid rgba(37,99,235,${0.15 - i * 0.04})`,
                    background: i === 0 ? "linear-gradient(135deg, #eff6ff, #dbeafe)" : "transparent",
                  }} />
                ))}
                <div style={{
                  position: "absolute", inset: 0, borderRadius: "50%",
                  background: "linear-gradient(135deg, #1e40af, #2563eb)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 20px 60px rgba(37,99,235,0.3)",
                }}>
                  <UserCog style={{ width: 48, height: 48, color: "#fff" }} />
                </div>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <div key={deg} style={{
                    position: "absolute",
                    width: 34, height: 34, borderRadius: "50%",
                    background: "#fff", border: "2px solid #bfdbfe",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    top:  `calc(50% + ${Math.sin((deg * Math.PI) / 180) * 104}px - 17px)`,
                    left: `calc(50% + ${Math.cos((deg * Math.PI) / 180) * 104}px - 17px)`,
                    boxShadow: "0 4px 16px rgba(37,99,235,0.15)",
                  }}>
                    <Users style={{ width: 13, height: 13, color: "#2563eb" }} />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="section-tag">Account Profiling</div>
              <div className="blue-divider" />
              <h2 className="section-heading" style={{ marginBottom: 20 }}>
                Deep-Dive<br />Account Intelligence
              </h2>
              <p className="section-sub" style={{ marginBottom: 12 }}>
                Our account profiling services combine human expertise, technological advancements, and thorough research strategies.
              </p>
              <p className="section-sub" style={{ marginBottom: 32 }}>
                We support your sales team in reaching relevant prospects who can drive more business opportunities.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px", marginBottom: 36 }}>
                {profilingItems.map((item) => <CheckItem key={item} label={item} />)}
              </div>
              <a href="/contact" className="btn-primary">
                Explore Account Profiling <ArrowRight style={{ width: 15, height: 15 }} />
              </a>
            </div>
          </div>
        </section>

        {/* ══ CTA BANNER ══ */}
        <section
          style={{
            background: "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)",
            padding: "80px 24px",
            textAlign: "center",
          }}
        >
          <div style={{ maxWidth: 600, margin: "0 auto" }}>
            <h2 className="section-heading" style={{ color: "#fff", marginBottom: 20 }}>
              Ready to Transform<br />Your B2B Outreach?
            </h2>
            <p href="/about" style={{ fontSize: 16, color: "rgba(255,255,255,0.7)", marginBottom: 36, lineHeight: 1.7 }}>
              Get started with the most accurate B2B database in the industry — no commitment required.
            </p>
            <a href="/contact" className="btn-white">
              Request a Free Demo <ArrowRight style={{ width: 15, height: 15 }} />
            </a>
          </div>
        </section>

      </div>
    </>
  );
}