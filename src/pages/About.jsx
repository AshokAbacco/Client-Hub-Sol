import React from "react";
import {
  ShieldCheck,
  Lightbulb,
  Trophy,
  Handshake,
  TrendingUp,
  Users,
  Database,
  Compass,
  ArrowRight,
} from "lucide-react";

/* ─── Data ─────────────────────────────────────────────── */
const stats = [
  { value: "460M+", label: "B2B Contacts" },
  { value: "20K+",  label: "Customers Served" },
  { value: "85%",   label: "Retention Rate" },
  { value: "250+",  label: "Data Experts" },
];

const coreValues = [
  {
    Icon: ShieldCheck,
    title: "Integrity",
    desc: "We uphold the highest standards of integrity in all our actions, ensuring complete transparency and GDPR compliance in our data handling processes.",
  },
  {
    Icon: Lightbulb,
    title: "Innovation",
    desc: "We continuously invest in cutting-edge technology and AI to deliver the most accurate and comprehensive data solutions to our clients.",
  },
  {
    Icon: Trophy,
    title: "Excellence",
    desc: "We strive for excellence in everything we do, from data quality to customer service, ensuring our clients receive the best possible experience.",
  },
  {
    Icon: Handshake,
    title: "Partnership",
    desc: "We view our clients as partners, working collaboratively to understand their unique needs and deliver customised solutions that drive results.",
  },
  {
    Icon: TrendingUp,
    title: "Growth",
    desc: "We're committed to the growth of our clients' businesses, providing them with the tools and insights needed to reach new heights.",
  },
  {
    Icon: Users,
    title: "Expertise",
    desc: "Our team of 250+ data experts brings unparalleled knowledge and experience to every project, ensuring superior results.",
  },
];

const team = [
  { name: "Sales Person",  role: "craig.parker@clienthubsolutions.com",  initials: "CP" },
  { name: "Sales Manager", role: "kevin.carter@clienthubsolutions.com",  initials: "KC" },
  { name: "Enquire",       role: "sales@clienthubsolutions.com",           initials: "CHS" },
];

/* ─── Styles ─────────────────────────────────────────── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

  .about-root {
    font-family: 'DM Sans', sans-serif;
    color: #1a1a2e;
    background: #fff;
  }

  /* ── Hero ── */
  .ab-hero {
    background: linear-gradient(135deg, #1e40af 0%, #2563eb 55%, #3b82f6 100%);
    padding: 100px 24px 80px;
    position: relative;
    overflow: hidden;
  }
  .ab-hero::before {
    content: '';
    position: absolute;
    width: 600px; height: 600px;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.07);
    top: calc(50% - 300px); right: -200px;
    pointer-events: none;
  }
  .ab-hero::after {
    content: '';
    position: absolute;
    width: 400px; height: 400px;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.05);
    top: calc(50% - 200px); right: -50px;
    pointer-events: none;
  }
  .ab-hero-inner { max-width: 1200px; margin: 0 auto; position: relative; z-index: 1; }
  .ab-hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(255,255,255,0.12);
    border: 1.5px solid rgba(255,255,255,0.2);
    color: #fff;
    font-family: 'Sora', sans-serif;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 6px 14px;
    border-radius: 999px;
    margin-bottom: 20px;
  }
  .ab-hero h1 {
    font-family: 'Sora', sans-serif;
    font-size: clamp(2.4rem, 6vw, 4rem);
    font-weight: 800;
    color: #fff;
    line-height: 1.1;
    margin-bottom: 16px;
    letter-spacing: -0.02em;
  }
  .ab-hero h1 span { color: #bfdbfe; }
  .ab-hero p {
    color: rgba(255,255,255,0.72);
    font-size: 1.05rem;
    max-width: 480px;
    line-height: 1.75;
    font-weight: 300;
  }

  /* ── Section common ── */
  .ab-section { padding: 88px 24px; }
  .ab-inner { max-width: 1200px; margin: 0 auto; }

  .ab-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: 'Sora', sans-serif;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #2563eb;
    background: #eff6ff;
    border: 1.5px solid #bfdbfe;
    padding: 5px 14px;
    border-radius: 999px;
    margin-bottom: 16px;
  }

  .ab-divider {
    width: 40px; height: 3px;
    background: #2563eb; border-radius: 2px;
    margin-bottom: 18px;
  }

  .ab-title {
    font-family: 'Sora', sans-serif;
    font-size: clamp(1.7rem, 4vw, 2.6rem);
    font-weight: 800;
    color: #0f172a;
    margin-bottom: 16px;
    line-height: 1.15;
    letter-spacing: -0.02em;
  }
  .ab-body {
    color: #64748b;
    font-size: 0.95rem;
    line-height: 1.8;
    margin-bottom: 14px;
    font-weight: 300;
  }

  /* ── Two-col ── */
  .ab-two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 72px;
    align-items: center;
  }
  @media (max-width: 768px) {
    .ab-two-col { grid-template-columns: 1fr; gap: 40px; }
    .ab-two-col .ab-visual-first { order: -1; }
  }

  /* ── Story visual ── */
  .ab-story-visual {
    background: linear-gradient(135deg, #1e40af 0%, #2563eb 60%, #3b82f6 100%);
    border-radius: 24px;
    height: 340px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
    box-shadow: 0 40px 80px rgba(37,99,235,0.28);
  }
  .ab-story-visual::before {
    content: '';
    position: absolute;
    width: 300px; height: 300px;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.08);
    top: -100px; left: -80px;
  }
  .ab-story-visual::after {
    content: '';
    position: absolute;
    width: 200px; height: 200px;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.06);
    bottom: -60px; right: -60px;
  }
  .ab-story-inner { position: relative; z-index: 1; text-align: center; }
  .ab-story-icon {
    width: 64px; height: 64px;
    background: rgba(255,255,255,0.12);
    border-radius: 18px;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 16px;
    border: 1px solid rgba(255,255,255,0.15);
    backdrop-filter: blur(10px);
  }
  .ab-story-big {
    font-family: 'Sora', sans-serif;
    font-size: 2rem;
    font-weight: 800;
    letter-spacing: 6px;
    color: #fff;
    line-height: 1;
  }
  .ab-story-sub {
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 4px;
    color: #93c5fd;
    margin-top: 6px;
    text-transform: uppercase;
  }

  /* ── Mission visual ── */
  .ab-mission-visual {
    background: #fff;
    border: 1.5px solid #e2e8f0;
    border-radius: 24px;
    height: 300px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8px 40px rgba(37,99,235,0.06);
  }
  .ab-rings { position: relative; width: 180px; height: 180px; }
  .ab-ring {
    position: absolute;
    border-radius: 50%;
    border: 1.5px solid;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
  }
  .ab-ring-1 { width: 180px; height: 180px; border-color: #bfdbfe; }
  .ab-ring-2 { width: 128px; height: 128px; border-color: #93c5fd; }
  .ab-ring-3 { width: 80px;  height: 80px;  border-color: #60a5fa; }
  .ab-ring-center {
    position: absolute;
    width: 50px; height: 50px;
    background: linear-gradient(135deg, #1d4ed8, #3b82f6);
    border-radius: 50%;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 0 8px rgba(37,99,235,0.1);
  }

  /* ── Stats band — the ONE blue section ── */
  .ab-stats {
    background: linear-gradient(135deg, #1e40af 0%, #2563eb 100%);
    padding: 80px 24px;
    position: relative;
    overflow: hidden;
  }
  .ab-stats::before {
    content: '';
    position: absolute;
    width: 500px; height: 500px;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.07);
    top: -200px; right: -100px;
    pointer-events: none;
  }
  .ab-stats-inner { max-width: 1000px; margin: 0 auto; position: relative; z-index: 1; }
  .ab-stats-title {
    font-family: 'Sora', sans-serif;
    font-size: clamp(1.4rem, 3vw, 2rem);
    font-weight: 800;
    color: #fff;
    text-align: center;
    margin-bottom: 48px;
    letter-spacing: -0.02em;
  }
  .ab-stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 2px;
    background: rgba(255,255,255,0.1);
    border-radius: 20px;
    overflow: hidden;
    border: 1.5px solid rgba(255,255,255,0.15);
  }
  @media (max-width: 640px) {
    .ab-stats-grid { grid-template-columns: repeat(2, 1fr); }
  }
  .ab-stat-cell {
    padding: 40px 24px;
    text-align: center;
    background: rgba(255,255,255,0.04);
    transition: background 0.2s;
  }
  .ab-stat-cell:hover { background: rgba(255,255,255,0.09); }
  .ab-stat-value {
    font-family: 'Sora', sans-serif;
    font-size: clamp(2rem, 4vw, 2.8rem);
    font-weight: 800;
    color: #fff;
    line-height: 1;
    margin-bottom: 8px;
    letter-spacing: -0.03em;
  }
  .ab-stat-label { color: #93c5fd; font-size: 0.8rem; font-weight: 500; letter-spacing: 0.5px; }

  /* ── Values ── */
  .ab-values-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    margin-top: 48px;
  }
  @media (max-width: 900px) { .ab-values-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 560px) { .ab-values-grid { grid-template-columns: 1fr; } }

  .ab-value-card {
    background: #fff;
    border: 1.5px solid #e2e8f0;
    border-radius: 20px;
    padding: 28px;
    transition: all 0.25s;
    cursor: default;
    position: relative;
    overflow: hidden;
  }
  .ab-value-card::before {
    content: '';
    position: absolute;
    top: 0; left: 28px; right: 28px; height: 3px;
    background: linear-gradient(90deg, #2563eb, #60a5fa);
    border-radius: 0 0 3px 3px;
    opacity: 0;
    transition: opacity 0.25s;
  }
  .ab-value-card:hover {
    border-color: #bfdbfe;
    box-shadow: 0 12px 40px rgba(37,99,235,0.1);
    transform: translateY(-4px);
  }
  .ab-value-card:hover::before { opacity: 1; }

  .ab-value-icon {
    width: 46px; height: 46px;
    border-radius: 13px;
    background: linear-gradient(135deg, #2563eb, #3b82f6);
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 18px;
    box-shadow: 0 8px 20px rgba(37,99,235,0.25);
  }
  .ab-value-title {
    font-family: 'Sora', sans-serif;
    font-size: 0.95rem;
    font-weight: 700;
    color: #0f172a;
    margin-bottom: 8px;
  }
  .ab-value-desc { color: #64748b; font-size: 0.83rem; line-height: 1.75; }

  /* ── Team ── */
  .ab-team-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 36px;
    margin-top: 48px;
    max-width: 850px;
    margin-left: auto;
    margin-right: auto;
  }
  @media (max-width: 640px) { .ab-team-grid { grid-template-columns: repeat(2, 1fr); gap: 20px; } }

  .ab-team-card {
    text-align: center;
    background: #fff;
    border: 1.5px solid #e2e8f0;
    border-radius: 20px;
    padding: 32px 20px 24px;
    transition: all 0.25s;
    cursor: default;
  }
  .ab-team-card:hover {
    border-color: #bfdbfe;
    box-shadow: 0 12px 40px rgba(37,99,235,0.1);
    transform: translateY(-4px);
  }
  .ab-team-avatar {
    width: 72px; height: 72px;
    border-radius: 50%;
    background: linear-gradient(135deg, #1d4ed8, #3b82f6);
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 16px;
    font-family: 'Sora', sans-serif;
    font-size: 1rem;
    font-weight: 800;
    color: #fff;
    box-shadow: 0 8px 24px rgba(29,78,216,0.25);
    transition: transform 0.2s;
  }
  .ab-team-card:hover .ab-team-avatar { transform: scale(1.06); }
  .ab-team-name {
    font-family: 'Sora', sans-serif;
    font-size: 0.92rem;
    font-weight: 700;
    color: #0f172a;
    margin-bottom: 6px;
  }
  .ab-team-role {
    color: #3b82f6;
    font-size: 0.75rem;
    font-weight: 500;
    line-height: 1.5;
    word-break: break-all;
  }

  /* ── CTA ── */
  .ab-cta {
    background: linear-gradient(135deg, #1e40af 0%, #2563eb 100%);
    padding: 96px 24px;
    text-align: center;
    position: relative;
    overflow: hidden;
  }
  .ab-cta::before {
    content: '';
    position: absolute;
    width: 500px; height: 500px;
    border-radius: 50%;
    border: 1px solid rgba(255,255,255,0.07);
    top: -200px; left: 50%;
    transform: translateX(-50%);
    pointer-events: none;
  }
  .ab-cta-inner { position: relative; z-index: 1; max-width: 600px; margin: 0 auto; }
  .ab-cta-title {
    font-family: 'Sora', sans-serif;
    font-size: clamp(1.8rem, 5vw, 3rem);
    font-weight: 800;
    color: #fff;
    margin-bottom: 16px;
    line-height: 1.15;
    letter-spacing: -0.02em;
  }
  .ab-cta-sub {
    color: rgba(255,255,255,0.72);
    font-size: 0.95rem;
    margin-bottom: 36px;
    line-height: 1.75;
    font-weight: 300;
  }
  .ab-cta-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: #fff;
    color: #2563eb;
    font-family: 'Sora', sans-serif;
    font-weight: 700;
    font-size: 0.85rem;
    letter-spacing: 0.04em;
    padding: 14px 32px;
    border-radius: 999px;
    text-decoration: none;
    transition: all 0.2s;
    box-shadow: 0 8px 24px rgba(0,0,0,0.15);
  }
  .ab-cta-btn:hover {
    background: #eff6ff;
    transform: translateY(-2px);
    box-shadow: 0 12px 32px rgba(0,0,0,0.18);
  }
`;

/* ═══════════════════════════════════════
   ABOUT PAGE
═══════════════════════════════════════ */
export default function About() {
  return (
    <>
      <style>{styles}</style>
      <div className="about-root">

        {/* 1. HERO */}
        <section className="ab-hero">
          <div className="ab-hero-inner">
            <div className="ab-hero-badge">
              <ShieldCheck size={11} /> Who We Are
            </div>
            <h1>
              About <span>Client Hub</span><br />Solutions
            </h1>
            <p>
              Transforming businesses through accurate data intelligence and innovative B2B solutions.
            </p>
          </div>
        </section>

        {/* 2. OUR STORY */}
        <section className="ab-section" style={{ background: "#fff" }}>
          <div className="ab-inner">
            <div className="ab-two-col">
              <div className="ab-visual-first">
                <div className="ab-story-visual">
                  <div className="ab-story-inner">
                    <div className="ab-story-icon">
                      <Database size={28} color="#bfdbfe" />
                    </div>
                    <div className="ab-story-big">DATA</div>
                    <div className="ab-story-sub">DRIVEN</div>
                  </div>
                </div>
              </div>
              <div>
                <span className="ab-label">Our Story</span>
                <div className="ab-divider" />
                <h2 className="ab-title">Built on a Vision to Revolutionize B2B Data</h2>
                <p className="ab-body">
                  Founded with a vision to revolutionize B2B data solutions, Client Hub Solutions has grown into a trusted partner for businesses worldwide. We understand that in today's digital age, accurate and comprehensive data is the cornerstone of successful marketing strategies.
                </p>
                <p className="ab-body">
                  Our journey began with a simple mission: to provide businesses with access to the most reliable and extensive B2B contact database available. Over the years, we've helped thousands of companies connect with their ideal customers.
                </p>
                <p className="ab-body">
                  Today, we're proud to serve over 20,000 customers across various industries, maintaining an impressive 85% retention rate through our commitment to quality and innovation.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. OUR MISSION */}
        <section className="ab-section" style={{ background: "#f8fafc" }}>
          <div className="ab-inner">
            <div className="ab-two-col">
              <div>
                <span className="ab-label">Our Mission</span>
                <div className="ab-divider" />
                <h2 className="ab-title">Empowering Decisions Through Data Intelligence</h2>
                <p className="ab-body">
                  We're on a mission to empower businesses with the data intelligence they need to make informed decisions and drive growth. Our comprehensive database of 460 million B2B contacts spans across industries and geographies.
                </p>
                <p className="ab-body">
                  We believe in the power of accurate data combined with cutting-edge technology. Our team of 250+ data experts works tirelessly to ensure every record meets the highest standards of quality and compliance.
                </p>
                <p className="ab-body">
                  Through continuous innovation and unwavering commitment to our clients' success, we're transforming how businesses approach B2B marketing and sales.
                </p>
              </div>
              <div className="ab-mission-visual">
                <div className="ab-rings">
                  <div className="ab-ring ab-ring-1" />
                  <div className="ab-ring ab-ring-2" />
                  <div className="ab-ring ab-ring-3" />
                  <div className="ab-ring-center">
                    <Compass size={22} color="#fff" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. STATS — the ONE blue section */}
        <div className="ab-stats">
          <div className="ab-stats-inner">
            <div className="ab-stats-title">Our Impact by Numbers</div>
            <div className="ab-stats-grid">
              {stats.map(({ value, label }) => (
                <div key={label} className="ab-stat-cell">
                  <div className="ab-stat-value">{value}</div>
                  <div className="ab-stat-label">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5. CORE VALUES */}
        <section className="ab-section" style={{ background: "#fff" }}>
          <div className="ab-inner">
            <div style={{ textAlign: "center" }}>
              <span className="ab-label">Core Values</span>
              <div className="ab-divider" style={{ margin: "0 auto 4px" }} />
              <h2 className="ab-title" style={{ maxWidth: 480, margin: "0 auto 4px" }}>
                What We Stand For
              </h2>
            </div>
            <div className="ab-values-grid">
              {coreValues.map(({ Icon, title, desc }) => (
                <div key={title} className="ab-value-card">
                  <div className="ab-value-icon">
                    <Icon size={20} color="#fff" />
                  </div>
                  <div className="ab-value-title">{title}</div>
                  <div className="ab-value-desc">{desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. TEAM */}
        <section className="ab-section" style={{ background: "#f8fafc" }}>
          <div className="ab-inner">
            <div style={{ textAlign: "center" }}>
              <span className="ab-label">Leadership Team</span>
              <div className="ab-divider" style={{ margin: "0 auto 4px" }} />
              <h2 className="ab-title" style={{ maxWidth: 400, margin: "0 auto 4px" }}>
                The People Behind the Platform
              </h2>
            </div>
           <div className="ab-team-grid">
            {team.map(({ name, role, initials }) => (
                <div key={name} className="ab-team-card">
                <div className="ab-team-avatar">{initials}</div>

                <div className="ab-team-name">{name}</div>

                <a href={`mailto:${role}`} className="ab-team-role">
                    {role}
                </a>

                </div>
            ))}
            </div>
          </div>
        </section>

        {/* 7. CTA */}
        <section className="ab-cta">
          <div className="ab-cta-inner">
            <h2 className="ab-cta-title">Ready to Transform<br />Your Business?</h2>
            <p className="ab-cta-sub">
              Join thousands of businesses that trust Client Hub Solutions for their data intelligence needs.
            </p>
            <a href="/contact" className="ab-cta-btn">
              Get In Touch <ArrowRight size={16} />
            </a>
          </div>
        </section>

      </div>
    </>
  );
}