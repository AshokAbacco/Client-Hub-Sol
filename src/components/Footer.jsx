import { useState } from "react";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = () => {
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

const quickLinks = [
  { name: "Home", path: "/" },
  { name: "About Us", path: "/about" },
  { name: "Event Attendees", path: "/events" },
  { name: "Contact Us", path: "/contact" },
];

  const socialLinks = [
    {
      name: "LinkedIn",
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
      path: "https://www.linkedin.com/in/client-hub-solutions-17029a185/",
    },
    {
      name: "Facebook",
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
    },
    {
      name: "Twitter",
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
        </svg>
      ),
    
    },
  ];

  return (
    <footer className="bg-gray-950 text-white">
      {/* Top blue accent bar */}
      <div className="h-1 bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Contact Us */}
          <div>
            <h3 className="text-xs font-bold tracking-widest uppercase text-white mb-5 after:block after:w-8 after:h-0.5 after:bg-blue-500 after:mt-2">
              Contact Us
            </h3>
            <p className="text-blue-300 font-semibold text-sm mb-3 uppercase tracking-wide">
              Client Hub Solutions
            </p>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              3559 Silverside Rd, Suite 350 <br />
              Wilmington, DE 19810 USA
            </p>
            <div className="space-y-2">
              <a
                href="tel:+13022975898"
                className="flex items-center gap-2 text-gray-400 hover:text-blue-400 text-sm transition-colors group"
              >
                <span className="w-7 h-7 rounded-md bg-blue-900/40 group-hover:bg-blue-800/60 flex items-center justify-center transition-colors flex-shrink-0">
                  <svg className="w-3.5 h-3.5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </span>
                +1-302-297-5898
              </a>
              <a
                href="mailto:info@clienthubsolutions.com"
                className="flex items-center gap-2 text-gray-400 hover:text-blue-400 text-sm transition-colors group"
              >
                <span className="w-7 h-7 rounded-md bg-blue-900/40 group-hover:bg-blue-800/60 flex items-center justify-center transition-colors flex-shrink-0">
                  <svg className="w-3.5 h-3.5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </span>
                info@clienthubsolutions.com
              </a>
            </div>
          </div>

          {/* Member Of */}
          <div>
            <h3 className="text-xs font-bold tracking-widest uppercase text-white mb-5 after:block after:w-8 after:h-0.5 after:bg-blue-500 after:mt-2">
              Member Of
            </h3>
            <div className="flex gap-3">
             {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="w-10 h-10 rounded-lg bg-blue-800/50 hover:bg-blue-600 flex items-center justify-center text-blue-200 hover:text-white transition-all duration-200 hover:scale-110 hover:shadow-lg hover:shadow-blue-700/30"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold tracking-widest uppercase text-white mb-5 after:block after:w-8 after:h-0.5 after:bg-blue-500 after:mt-2">
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.path}
                    className="text-gray-400 hover:text-blue-400 text-sm transition-colors duration-150 flex items-center gap-2 group"
                  >
                    <span className="w-0 group-hover:w-3 h-0.5 bg-blue-500 transition-all duration-200 rounded" />
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-xs font-bold tracking-widest uppercase text-white mb-5 after:block after:w-8 after:h-0.5 after:bg-blue-500 after:mt-2">
              Newsletter
            </h3>
            <p className="text-gray-400 text-sm mb-4 leading-relaxed">
              Subscribe to our newsletter for the latest updates and news.
            </p>
            <div className="space-y-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubscribe()}
                placeholder="Your email address"
                className="w-full bg-gray-800 border border-gray-700 focus:border-blue-500 text-white placeholder-gray-500 rounded-lg px-4 py-3 text-sm outline-none transition-colors"
              />
              <button
                onClick={handleSubscribe}
                className={`w-full py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  subscribed
                    ? "bg-green-500 text-white"
                    : "bg-blue-600 hover:bg-blue-500 text-white hover:shadow-lg hover:shadow-blue-700/30"
                }`}
              >
                {subscribed ? "✓ Subscribed!" : "Subscribe"}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} Client Hub Solutions. All rights reserved.
          </p>
          <div className="flex gap-5">
            {["Privacy Policy", "Terms of Service"].map((item) => (
              <a
                key={item}
                href="#"
                className="text-gray-500 hover:text-blue-400 text-xs transition-colors"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;