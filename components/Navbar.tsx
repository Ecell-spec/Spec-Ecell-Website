'use client';

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { siteImages } from "@/config/siteImages";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const pathname = usePathname();

  const links = [
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about" },
    { name: "Events", path: "/events" },
    { name: "Our Team", path: "/team" },
    { name: "Blog", path: "/blog" },
  ];

  return (
    <header className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <nav className="w-full max-w-4xl pointer-events-auto relative backdrop-blur-3xl bg-gradient-to-b from-white/[0.08] to-transparent border border-white/20 rounded-full px-6 py-2.5 md:py-3 navbar-glow flex items-center justify-between transition-all duration-300">
        <Link
          href="/"
          className="flex items-center gap-3 text-sm font-display font-black tracking-widest text-white z-50 pl-2"
        >
          {!logoError && (
            <img
              src={siteImages.logo}
              alt="E-CELL Logo"
              onError={() => setLogoError(true)}
              className="w-7 h-7 object-contain rounded-full border border-white/20"
            />
          )}
          <span>SPEC E-CELL</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex gap-2">
          {links.map((link) => {
            const isActive = pathname === link.path;
            return (
              <Link
                key={link.path}
                href={link.path}
                className={`text-[10px] md:text-xs uppercase tracking-widest px-4 py-1.5 rounded-full transition-all duration-300 font-semibold ${
                  isActive
                    ? "bg-white/10 text-white border border-white/15 shadow-[0_2px_10px_rgba(255,255,255,0.05)]"
                    : "text-neutral-400 hover:text-white border border-transparent"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden z-50 text-white p-1.5 hover:bg-white/5 rounded-full transition-colors"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        {/* Mobile Nav */}
        {isOpen && (
          <div className="absolute top-14 left-0 right-0 bg-gradient-to-b from-neutral-900/90 to-neutral-950/95 backdrop-blur-3xl border border-white/20 rounded-3xl p-6 flex flex-col gap-4 md:hidden shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_20px_40px_rgba(0,0,0,0.8)]">
            {links.map((link) => {
              const isActive = pathname === link.path;
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`text-lg font-display font-bold uppercase tracking-wider py-1 px-2 rounded-xl transition-all ${
                    isActive ? "text-white bg-white/5" : "text-neutral-400 hover:text-white"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>
        )}
      </nav>
    </header>
  );
}
