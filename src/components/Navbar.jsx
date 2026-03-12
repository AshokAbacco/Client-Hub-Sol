import { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, Menu, X, Search } from "lucide-react";
// Search kept for mobile menu

/* ─────────────────────────────────────────────
   NAV DATA
───────────────────────────────────────────── */
const topRow = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Events", path: "/events" },
  { label: "Samples", path: "/samples" },
  { label: "Contact Us", path: "/contact" },
  { label: "Member Login", path: "/login", isButton: true },
];

/* ─────────────────────────────────────────────
   DROPDOWN COMPONENT
───────────────────────────────────────────── */
function Dropdown({ label, children, isMobile = false, onNavigate }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (isMobile) {
    return (
      <div>
        <button
          onClick={() => setOpen(!open)}
          className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium text-gray-700 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
        >
          {label}
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </button>
        {open && (
          <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-blue-100 pl-3">
            {children.map((c) => (
              <button
                key={c.path}
                onClick={() => {
                  onNavigate(c.path);
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm text-gray-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-0.5 text-sm font-medium text-gray-700 hover:text-blue-700 transition-colors duration-150 py-1 group"
      >
        {label}
        <ChevronDown
          className={`w-3.5 h-3.5 mt-0.5 transition-transform duration-200 text-gray-400 group-hover:text-blue-500 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          className="absolute top-full left-0 mt-1 w-52 bg-white rounded-xl shadow-xl shadow-gray-200/80 border border-gray-100 overflow-hidden z-50"
        >
          {children.map((c) => (
            <NavLink
              key={c.path}
              to={c.path}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors duration-150 ${
                  isActive
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                }`
              }
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
              {c.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN NAVBAR
───────────────────────────────────────────── */
const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleMobileNav = (path) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 bg-white transition-shadow duration-300 ${
          scrolled ? "shadow-md" : "shadow-sm"
        }`}
      >
        <div className="border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">

              {/* ── Logo ── */}
              <NavLink to="/" className="flex items-center flex-shrink-0">
                <img
                  src="/images/logo.png"
                  alt="Logo"
                  className="h-15 w-auto object-contain"
                />
              </NavLink>

              {/* ── Desktop nav links + Member Login button (hidden on mobile) ── */}
              <div className="hidden md:flex items-center gap-8">
                {topRow.map((item) => {
                  if (item.isButton) {
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        className="px-5 py-2 rounded-md bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-all duration-200 shadow-sm hover:shadow-md"
                      >
                        {item.label}
                      </NavLink>
                    );
                  }
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === "/"}
                      className={({ isActive }) =>
                        `text-[15px] font-medium transition-colors duration-150 ${
                          isActive
                            ? "text-blue-700 font-semibold"
                            : "text-gray-700 hover:text-blue-700"
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  );
                })}
              </div>

              {/* ── Mobile hamburger (visible only on mobile) ── */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Mobile menu (only shown on mobile) ── */}
      {mobileOpen && (
        <div className="fixed top-16 left-0 right-0 z-40 bg-white border-t border-gray-100 shadow-xl md:hidden overflow-y-auto max-h-[calc(100vh-64px)]">
          <div className="px-4 py-4 space-y-1">
            {/* Mobile search */}
            <div className="relative mb-3">
              <input
                type="text"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder="Search..."
                className="w-full pl-3 pr-9 py-2 text-sm border border-gray-200 rounded-full focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-200 transition-all placeholder-gray-400"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest px-3 pt-1 pb-0.5">
              Main
            </p>
            {topRow.map((item) => (
              <button
                key={item.path}
                onClick={() => handleMobileNav(item.path)}
                className={`w-full text-left px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                  item.isButton
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "text-gray-700 hover:text-blue-700 hover:bg-blue-50"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Spacer so page content doesn't sit under the fixed navbar */}
      <div className="h-16" />
    </>
  );
};

export default Navbar;