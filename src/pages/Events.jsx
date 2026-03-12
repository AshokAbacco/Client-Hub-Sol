import { useState, useEffect } from "react";
import { FileText, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

const allEvents = [
  // Page 1
  { name: "BIO International Convention", category: "Biotechnology & Pharma", exhibitors: "1,400+ exhibitors", attendees: "18,500+ Attendees" },
  { name: "HIMSS Global Health Conference", category: "Healthcare IT", exhibitors: "950+ exhibitors", attendees: "30,000+ Attendees" },
  { name: "Mobile World Congress (MWC Barcelona)", category: "Telecom & Mobile Tech", exhibitors: "2,900+ exhibitors", attendees: "108,000+ Attendees" },
  { name: "CPhI Worldwide", category: "Pharmaceuticals", exhibitors: "2,400+ exhibitors", attendees: "45,000+ Attendees" },
  { name: "Interpack", category: "Packaging Industry", exhibitors: "2,800+ exhibitors", attendees: "161,000+ Attendees" },
  { name: "Hannover Messe", category: "Industrial Technology", exhibitors: "6,500+ exhibitors", attendees: "215,000+ Attendees" },
  { name: "CES – Consumer Electronics Show", category: "Technology", exhibitors: "4,500+ exhibitors", attendees: "141,000+ Attendees" },
  // Page 2
  { name: "Arab Health", category: "Healthcare & Medical", exhibitors: "3,500+ exhibitors", attendees: "55,000+ Attendees" },
  { name: "Medica World Forum", category: "Medical Technology", exhibitors: "5,500+ exhibitors", attendees: "81,000+ Attendees" },
  { name: "Automechanika Frankfurt", category: "Automotive", exhibitors: "4,800+ exhibitors", attendees: "136,000+ Attendees" },
  { name: "GITEX Technology Week", category: "Information Technology", exhibitors: "5,000+ exhibitors", attendees: "100,000+ Attendees" },
  { name: "Bauma Munich", category: "Construction & Mining", exhibitors: "3,700+ exhibitors", attendees: "620,000+ Attendees" },
  { name: "Farnborough Airshow", category: "Aerospace & Defense", exhibitors: "1,500+ exhibitors", attendees: "80,000+ Attendees" },
  { name: "Paris Air Show", category: "Aviation & Aerospace", exhibitors: "2,400+ exhibitors", attendees: "140,000+ Attendees" },
  // Page 3
  { name: "Dubai Airshow", category: "Aviation", exhibitors: "1,200+ exhibitors", attendees: "80,000+ Attendees" },
  { name: "World Petroleum Congress", category: "Oil & Gas", exhibitors: "1,100+ exhibitors", attendees: "25,000+ Attendees" },
  { name: "Offshore Technology Conference", category: "Energy & Oil", exhibitors: "2,200+ exhibitors", attendees: "60,000+ Attendees" },
  { name: "Solar Power International", category: "Renewable Energy", exhibitors: "900+ exhibitors", attendees: "20,000+ Attendees" },
  { name: "WindEnergy Hamburg", category: "Wind Energy", exhibitors: "1,400+ exhibitors", attendees: "35,000+ Attendees" },
  { name: "Intersolar Europe", category: "Solar Technology", exhibitors: "1,300+ exhibitors", attendees: "45,000+ Attendees" },
  { name: "ADIPEC", category: "Petroleum & Energy", exhibitors: "2,000+ exhibitors", attendees: "105,000+ Attendees" },
  // Page 4
  { name: "Agritechnica", category: "Agricultural Technology", exhibitors: "2,900+ exhibitors", attendees: "450,000+ Attendees" },
  { name: "EuroTier", category: "Animal Farming", exhibitors: "1,800+ exhibitors", attendees: "160,000+ Attendees" },
  { name: "InfoComm", category: "AV & Communications", exhibitors: "1,000+ exhibitors", attendees: "44,000+ Attendees" },
  { name: "NAB Show", category: "Broadcasting & Media", exhibitors: "1,700+ exhibitors", attendees: "90,000+ Attendees" },
  { name: "ISE – Integrated Systems Europe", category: "AV Technology", exhibitors: "1,400+ exhibitors", attendees: "81,000+ Attendees" },
  { name: "CPhI India", category: "Pharma Ingredients", exhibitors: "1,200+ exhibitors", attendees: "30,000+ Attendees" },
  { name: "Texworld Paris", category: "Textile & Fashion", exhibitors: "1,100+ exhibitors", attendees: "18,000+ Attendees" },
  // Page 5
  { name: "Première Vision Paris", category: "Fashion & Fabric", exhibitors: "1,800+ exhibitors", attendees: "60,000+ Attendees" },
  { name: "MAGIC Las Vegas", category: "Fashion & Apparel", exhibitors: "1,500+ exhibitors", attendees: "60,000+ Attendees" },
  { name: "Cosmoprof Worldwide Bologna", category: "Beauty & Cosmetics", exhibitors: "3,000+ exhibitors", attendees: "260,000+ Attendees" },
  { name: "Beautyworld Middle East", category: "Beauty & Personal Care", exhibitors: "1,800+ exhibitors", attendees: "40,000+ Attendees" },
  { name: "SIAL Paris", category: "Food & Beverage", exhibitors: "7,200+ exhibitors", attendees: "310,000+ Attendees" },
  { name: "Anuga Cologne", category: "Food & Agriculture", exhibitors: "7,500+ exhibitors", attendees: "165,000+ Attendees" },
  { name: "IBTM World Barcelona", category: "Meetings & Events", exhibitors: "3,000+ exhibitors", attendees: "15,000+ Attendees" },
  // Page 6
  { name: "ITB Berlin", category: "Travel & Tourism", exhibitors: "10,000+ exhibitors", attendees: "160,000+ Attendees" },
  { name: "World Travel Market London", category: "Tourism", exhibitors: "5,000+ exhibitors", attendees: "51,000+ Attendees" },
  { name: "FITUR Madrid", category: "International Tourism", exhibitors: "8,000+ exhibitors", attendees: "225,000+ Attendees" },
  { name: "IMEX Frankfurt", category: "Incentive Travel & Events", exhibitors: "3,500+ exhibitors", attendees: "14,000+ Attendees" },
  { name: "Arabian Travel Market", category: "Travel & Hospitality", exhibitors: "2,800+ exhibitors", attendees: "28,000+ Attendees" },
  { name: "LogiMat Stuttgart", category: "Logistics & Intralogistics", exhibitors: "1,700+ exhibitors", attendees: "65,000+ Attendees" },
  { name: "transport logistic Munich", category: "Transport & Logistics", exhibitors: "2,200+ exhibitors", attendees: "60,000+ Attendees" },
  // Page 7
  { name: "Breakbulk Europe", category: "Project Cargo & Logistics", exhibitors: "1,400+ exhibitors", attendees: "20,000+ Attendees" },
  { name: "Posidonia", category: "Shipping & Maritime", exhibitors: "2,000+ exhibitors", attendees: "22,000+ Attendees" },
  { name: "Nor-Shipping", category: "Maritime & Ocean Industries", exhibitors: "700+ exhibitors", attendees: "40,000+ Attendees" },
  { name: "SMM Hamburg", category: "Shipbuilding & Marine", exhibitors: "2,200+ exhibitors", attendees: "50,000+ Attendees" },
  { name: "EMO Hannover", category: "Metalworking & Machinery", exhibitors: "2,200+ exhibitors", attendees: "130,000+ Attendees" },
  { name: "Automatica Munich", category: "Robotics & Automation", exhibitors: "800+ exhibitors", attendees: "45,000+ Attendees" },
  { name: "SPS – Smart Production Solutions", category: "Automation Technology", exhibitors: "1,650+ exhibitors", attendees: "65,000+ Attendees" },
  // Page 8
  { name: "IMTS Chicago", category: "Manufacturing Technology", exhibitors: "2,400+ exhibitors", attendees: "129,000+ Attendees" },
  { name: "Formnext Frankfurt", category: "Additive Manufacturing", exhibitors: "900+ exhibitors", attendees: "35,000+ Attendees" },
  { name: "Compamed Düsseldorf", category: "Medical Supplier Market", exhibitors: "800+ exhibitors", attendees: "17,000+ Attendees" },
  { name: "analytica Munich", category: "Lab, Analytics & Biotech", exhibitors: "1,100+ exhibitors", attendees: "35,000+ Attendees" },
  { name: "Pittcon Conference", category: "Lab Science & Instrumentation", exhibitors: "800+ exhibitors", attendees: "16,000+ Attendees" },
  { name: "Black Hat USA", category: "Cybersecurity", exhibitors: "300+ exhibitors", attendees: "20,000+ Attendees" },
  { name: "RSA Conference San Francisco", category: "Information Security", exhibitors: "700+ exhibitors", attendees: "45,000+ Attendees" },
  // Page 9
  { name: "AWS re:Invent", category: "Cloud Computing", exhibitors: "500+ exhibitors", attendees: "60,000+ Attendees" },
  { name: "Google Cloud Next", category: "Cloud Technology", exhibitors: "400+ exhibitors", attendees: "30,000+ Attendees" },
  { name: "Microsoft Ignite", category: "Enterprise Technology", exhibitors: "350+ exhibitors", attendees: "25,000+ Attendees" },
  { name: "Salesforce Dreamforce", category: "CRM & Business Software", exhibitors: "800+ exhibitors", attendees: "170,000+ Attendees" },
  { name: "Web Summit Lisbon", category: "Technology & Startups", exhibitors: "2,000+ exhibitors", attendees: "70,000+ Attendees" },
  { name: "Medtec Japan", category: "Medical Device Manufacturing", exhibitors: "600+ exhibitors", attendees: "20,000+ Attendees" },
  { name: "LabAsia", category: "Laboratory Technology", exhibitors: "450+ exhibitors", attendees: "12,000+ Attendees" },
  // Page 10
  { name: "ICSE Mumbai", category: "Contract Services Pharma", exhibitors: "400+ exhibitors", attendees: "10,000+ Attendees" },
  { name: "Pharma Expo Chicago", category: "Pharmaceutical Equipment", exhibitors: "700+ exhibitors", attendees: "25,000+ Attendees" },
  { name: "EuroShop Düsseldorf", category: "Retail Technology", exhibitors: "2,200+ exhibitors", attendees: "94,000+ Attendees" },
  { name: "NRF – Retail's Big Show", category: "Retail & Commerce", exhibitors: "1,000+ exhibitors", attendees: "40,000+ Attendees" },
  { name: "Global DIY Summit", category: "Home Improvement & Retail", exhibitors: "500+ exhibitors", attendees: "1,500+ Attendees" },
  { name: "Ambiente Frankfurt", category: "Consumer Goods & Lifestyle", exhibitors: "4,200+ exhibitors", attendees: "134,000+ Attendees" },
  { name: "Canton Fair", category: "International Trade", exhibitors: "25,000+ exhibitors", attendees: "200,000+ Attendees" },
];

const ITEMS_PER_PAGE = 7;
const TOTAL_PAGES = 10;

export default function Events() {
  const [currentPage, setCurrentPage] = useState(1);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentEvents = allEvents.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= TOTAL_PAGES) setCurrentPage(page);
  };

  const getPageNumbers = () => {
    const pages = [];
    pages.push(1);
    if (currentPage > 3) pages.push("...");
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(TOTAL_PAGES - 1, currentPage + 1); i++) {
      pages.push(i);
    }
    if (currentPage < TOTAL_PAGES - 2) pages.push("...");
    pages.push(TOTAL_PAGES);
    return pages;
  };

  const DbIcon = () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path d="M3 12v3c0 1.657 3.134 3 7 3s7-1.343 7-3v-3c0 1.657-3.134 3-7 3s-7-1.343-7-3z" />
      <path d="M3 7v3c0 1.657 3.134 3 7 3s7-1.343 7-3V7c0 1.657-3.134 3-7 3S3 8.657 3 7z" />
      <path d="M17 5c0 1.657-3.134 3-7 3S3 6.657 3 5s3.134-3 7-3 7 1.343 7 3z" />
    </svg>
  );

  return (
    <div className="font-sans text-gray-900 overflow-x-hidden">
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeup { animation: fadeInUp 1s ease; }
        .animate-fadeup-delay { animation: fadeInUp 1s ease 0.2s backwards; }
      `}</style>


      {/* ── Hero ── */}
      <section
        className="pt-40 pb-24 text-white text-center relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #2563eb 0%, #1e40af 100%)", marginTop: "0" }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(255,255,255,0.1) 0%, transparent 50%)",
          }}
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4">
          <h1 className="text-5xl font-extrabold mb-6 animate-fadeup">
            Premium Event Attendees Lists
          </h1>
          <p className="text-xl mb-8 opacity-95 animate-fadeup-delay">
            Connect with verified professionals from top industry events worldwide
          </p>
          
        </div>
      </section>

      {/* ── How We Collect ── */}
      <section className="py-20" style={{ background: "#f8f9fa" }}>
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-center font-bold text-4xl mb-4" style={{ color: "#2563eb" }}>
            How We Collect Attendees Lists
          </h2>
          <p className="text-center text-gray-500 text-lg max-w-3xl mx-auto mb-14">
            We specialize in providing authentic and verified attendees databases from top industry trade shows, conferences, and expos worldwide. Our collection process is transparent and designed to ensure accuracies.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
                title: "Event Partnerships & Direct Sources",
                desc: "We collaborate with event organizers, associations, and industry bodies to gather attendees and exhibitor data.",
              },
              {
                icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
                title: "Official Publications & Directories",
                desc: "Many events release public directories of attendees, exhibitors, and sponsors. We collect and organize these lists, verified formats.",
              },
              {
                icon: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
                title: "On-Ground Research Teams",
                desc: "Our research specialists attend events, collect business cards, brochures, and conduct information directly from professionals.",
              },
              {
                icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
                title: "Legitimate Public & Business Sources",
                desc: "We enrich attendees data using official company websites, LinkedIn, and business directories – only from publicly available sources.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="bg-white p-10 rounded-2xl transition-all duration-300 hover:-translate-y-2"
                style={{ boxShadow: "0 5px 20px rgba(0,0,0,0.08)" }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = "0 15px 40px rgba(0,0,0,0.12)"}
                onMouseLeave={e => e.currentTarget.style.boxShadow = "0 5px 20px rgba(0,0,0,0.08)"}
              >
                <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-6" style={{ background: "linear-gradient(135deg,#2563eb,#3b82f6)" }}>
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={card.icon} />
                  </svg>
                </div>
                <h3 className="font-bold text-xl mb-3" style={{ color: "#2563eb" }}>{card.title}</h3>
                <p className="text-gray-500 leading-relaxed">{card.desc}</p>
              </div>
            ))}
            {/* Full-width 5th card */}
            <div
              className="md:col-span-2 bg-white p-10 rounded-2xl transition-all duration-300 hover:-translate-y-2"
              style={{ boxShadow: "0 5px 20px rgba(0,0,0,0.08)" }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = "0 15px 40px rgba(0,0,0,0.12)"}
              onMouseLeave={e => e.currentTarget.style.boxShadow = "0 5px 20px rgba(0,0,0,0.08)"}
            >
              <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-6" style={{ background: "linear-gradient(135deg,#2563eb,#3b82f6)" }}>
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="font-bold text-xl mb-3" style={{ color: "#2563eb" }}>Verification & Data Hygiene</h3>
              <p className="text-gray-500 leading-relaxed">Every Attendees contact is verified using email validation tools, phone checks, and human research to ensure accuracy and reduce bounces.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {[["500+", "Events Covered"], ["95%", "Data Accuracy"], ["1M", "Verified Contacts"], ["50+", "Industries"]].map(([num, label]) => (
              <div key={label} className="text-center py-8 px-4">
                <span className="block text-5xl font-extrabold mb-2" style={{ color: "#2563eb" }}>{num}</span>
                <span className="text-gray-500 font-medium">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why Stand Out ── */}
      <section className="py-20" style={{ background: "#f8f9fa" }}>
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-center font-bold text-4xl mb-14" style={{ color: "#2563eb" }}>
            Why Our Attendees Lists Stand Out
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15", title: "Fresh & Updated", desc: "We provide the most recent event data, so you connect with professionals who are active in the market." },
              { icon: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064", title: "Customized by Target", desc: "Filter by geography, job title, industry, event name, job title, company size, or region." },
              { icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z", title: "Compliance First", desc: "All our data is ethically provided – no consumer or personal data." },
              { icon: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6", title: "Value for Sales & Marketing", desc: "Connect directly with decision-makers who attended the exact shows you want to target." },
            ].map((box) => (
              <div
                key={box.title}
                className="bg-white p-10 rounded-2xl text-center transition-all duration-300 hover:-translate-y-2"
                style={{ boxShadow: "0 5px 20px rgba(0,0,0,0.08)" }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = "0 15px 40px rgba(0,0,0,0.12)"}
                onMouseLeave={e => e.currentTarget.style.boxShadow = "0 5px 20px rgba(0,0,0,0.08)"}
              >
                <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: "linear-gradient(135deg,#2563eb,#3b82f6)" }}>
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={box.icon} />
                  </svg>
                </div>
                <h4 className="font-bold text-lg mb-3" style={{ color: "#2563eb" }}>{box.title}</h4>
                <p className="text-gray-500 text-sm leading-relaxed">{box.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Events Table ── */}
      <section className="py-20" style={{ background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)" }}>
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-center font-bold text-4xl mb-10 flex items-center justify-center gap-3" style={{ color: "#2563eb" }}>
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Example Events We Cover
          </h2>

          <div className="bg-white rounded-2xl p-8" style={{ boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr style={{ background: "#f8f9fa" }}>
                    <th className="text-left px-5 py-4 text-gray-900 font-bold border-b border-gray-200">Event List Name</th>
                    <th className="text-left px-5 py-4 text-gray-900 font-bold border-b border-gray-200">Category / Sector</th>
                    <th className="text-left px-5 py-4 text-gray-900 font-bold border-b border-gray-200">Estimated Exhibitor</th>
                    <th className="text-left px-5 py-4 text-gray-900 font-bold border-b border-gray-200">Estimated Attendees</th>
                  </tr>
                </thead>
                <tbody>
                  {currentEvents.map((event, i) => (
                    <tr key={startIdx + i} className="border-b hover:bg-blue-50 transition-colors" style={{ borderColor: "#e5e7eb" }}>
                      <td className="px-5 py-4 align-middle text-gray-900">{event.name}</td>
                      <td className="px-5 py-4 align-middle text-gray-600">{event.category}</td>
                      <td className="px-5 py-4 align-middle text-gray-600">{event.exhibitors}</td>
                      <td className="px-5 py-4 align-middle text-gray-600">{event.attendees}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <nav className="flex justify-center items-center gap-1 mt-8 flex-wrap">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-lg text-sm font-medium border transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ color: "#2563eb", borderColor: "#e5e7eb" }}
                onMouseEnter={e => { if (currentPage !== 1) { e.currentTarget.style.background = "#2563eb"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#2563eb"; }}}
                onMouseLeave={e => { e.currentTarget.style.background = ""; e.currentTarget.style.color = "#2563eb"; e.currentTarget.style.borderColor = "#e5e7eb"; }}
              >
                Previous
              </button>

              {getPageNumbers().map((page, idx) =>
                page === "..." ? (
                  <span key={`ellipsis-${idx}`} className="px-3 py-2 text-gray-400 text-sm">...</span>
                ) : (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className="w-10 h-10 rounded-lg text-sm font-semibold border transition-all"
                    style={
                      currentPage === page
                        ? { background: "#2563eb", color: "#fff", borderColor: "#2563eb" }
                        : { color: "#2563eb", borderColor: "#e5e7eb" }
                    }
                    onMouseEnter={e => { if (currentPage !== page) { e.currentTarget.style.background = "#2563eb"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#2563eb"; }}}
                    onMouseLeave={e => { if (currentPage !== page) { e.currentTarget.style.background = ""; e.currentTarget.style.color = "#2563eb"; e.currentTarget.style.borderColor = "#e5e7eb"; }}}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === TOTAL_PAGES}
                className="px-4 py-2 rounded-lg text-sm font-medium border transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ color: "#2563eb", borderColor: "#e5e7eb" }}
                onMouseEnter={e => { if (currentPage !== TOTAL_PAGES) { e.currentTarget.style.background = "#2563eb"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#2563eb"; }}}
                onMouseLeave={e => { e.currentTarget.style.background = ""; e.currentTarget.style.color = "#2563eb"; e.currentTarget.style.borderColor = "#e5e7eb"; }}
              >
                Next
              </button>
            </nav>
          </div>
        </div>
      </section>

      {/* ── Quality Guaranteed ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1">
              <h2 className="font-bold text-4xl mb-8 flex items-center gap-3" style={{ color: "#1a1a1a" }}>
                <svg className="w-8 h-8" style={{ color: "#f59e0b" }} fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                Quality Guaranteed
              </h2>
              <div className="space-y-4">
                {[
                  <span>Our Attendees lists are <strong>not random data</strong></span>,
                  <span>They are <strong>curated, verified, and sourced directly</strong></span>,
                  <span>From <strong>legitimate event-related materials and research</strong></span>,
                ].map((text, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-4 rounded-xl transition-all duration-300 hover:translate-x-2 hover:bg-white cursor-default"
                    style={{ background: "#f8f9fa" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.boxShadow = "0 5px 15px rgba(0,0,0,0.1)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "#f8f9fa"; e.currentTarget.style.boxShadow = "none"; }}
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "#10b981" }}>
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-gray-800 font-medium">{text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 text-center">
              <div
                className="w-48 h-48 rounded-full flex flex-col items-center justify-center mx-auto mb-6"
                style={{ background: "linear-gradient(135deg,#2563eb,#3b82f6)", boxShadow: "0 20px 50px rgba(37,99,235,0.3)" }}
              >
                <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                </svg>
              </div>
              <h3 className="font-bold text-2xl mb-2" style={{ color: "#2563eb" }}>Verified Database</h3>
              <p style={{ color: "#666" }}>Every contact verified for accuracy</p>
            </div>
          </div>
        </div>
      </section>
      {/* ── CTA ── */}
      <section
        id="contact"
        className="py-20 text-white text-center"
        style={{ background: "linear-gradient(135deg, #2563eb 0%, #1e40af 100%)" }}
      >
        <div className="max-w-4xl mx-auto px-4">
          
          <h2 className="text-5xl font-extrabold mb-6">
            Ready to Connect with Industry Leaders?
          </h2>

          <p className="text-xl mb-10 opacity-95">
            Get in touch today and request a sample Attendees list tailored to your industry.
          </p>

          {/* Button */}
          <Link
            to="/samples"
            className="inline-flex items-center gap-2 bg-white text-blue-600 font-bold px-10 py-4 rounded-full shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <FileText className="w-5 h-5" />
            Request Sample List
          </Link>

          {/* Bottom note */}
          <p className="mt-5 text-sm opacity-80 flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            100% Compliance | B2B Data Only | Legitimate Sources
          </p>

        </div>
      </section>
      
    </div>
  );
}