"use client";

import Link from "next/link";

const V2Footer = () => {
  return (
    <footer className="relative bg-[#060608]/70 backdrop-blur-md border-t border-white/10 py-8">
      <div className="shell flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="eyebrow">
          © {new Date().getFullYear()} SARAN JAYA THILAK
        </span>

        <span className="eyebrow">BERLIN, GERMANY</span>

        <nav aria-label="Legal information" className="flex items-center gap-4">
          <Link
            href="/impressum"
            className="eyebrow hover:text-[#f2efe9] transition-colors"
          >
            IMPRESSUM
          </Link>
          <span className="text-white/20">·</span>
          <Link
            href="/datenschutz"
            className="eyebrow hover:text-[#f2efe9] transition-colors"
          >
            DATENSCHUTZ
          </Link>
        </nav>
      </div>
    </footer>
  );
};

export default V2Footer;
