'use client';

import Link from "next/link";

export default function Footer() {
  return (
    <footer className="py-16 px-8 border-t border-white/10 bg-neutral-950 text-neutral-400 text-sm">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <h3 className="text-xl font-display font-bold text-white mb-4">SPEC E-CELL</h3>
          <p className="max-w-xs leading-relaxed">
            Fostering innovation, entrepreneurship, and leadership among students.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4 uppercase tracking-wider text-xs">
            Quick Links
          </h4>
          <ul className="space-y-2">
            <li>
              <Link href="/" className="hover:text-white transition">
                Home
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white transition">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/events" className="hover:text-white transition">
                Events
              </Link>
            </li>
            <li>
              <Link href="/team" className="hover:text-white transition">
                Our Team
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-white transition">
                Blog
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4 uppercase tracking-wider text-xs">
            Connect
          </h4>
          <ul className="space-y-2">
            <li>
              <a
                href="https://www.instagram.com/ecell.spec/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition"
              >
                Instagram
              </a>
            </li>
            <li>
              <a
                href="https://www.linkedin.com/in/e-cell-spec-ba8600379"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition"
              >
                LinkedIn
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between">
        <p>© {new Date().getFullYear()} SPEC E-Cell. All rights reserved.</p>
        <p>Designed with premium craft.</p>
      </div>
    </footer>
  );
}
