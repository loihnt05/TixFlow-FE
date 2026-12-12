"use client";

import Link from "next/link";
import { Ticket } from "lucide-react";
import { useKeycloakAuth } from "@/components/auth-provider";
import {
  FooterLinkColumns,
  FooterNewsletterSupport,
} from "@/components/layout/footer-sections";

const SOCIAL_LINKS = [
  { href: "https://facebook.com", label: "Facebook", symbol: "f" },
  { href: "https://instagram.com", label: "Instagram", symbol: "in" },
  { href: "https://twitter.com", label: "X / Twitter", symbol: "𝕏" },
  { href: "https://youtube.com", label: "YouTube", symbol: "▶" },
  { href: "https://tiktok.com", label: "TikTok", symbol: "♪" },
];

export function Footer() {
  const auth = useKeycloakAuth();
  const isCustomer = auth.roles.includes("Customer");
  const isOrganizer = auth.roles.includes("Organizer");
  const isAdmin = auth.roles.includes("Admin");

  return (
    <footer className="site-footer" role="contentinfo">
      {/* Main Footer Container */}
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand & Contact & Socials (5 cols on lg) */}
          <div className="lg:col-span-5 space-y-4">
            <Link href="/" aria-label="TixFlow home" className="inline-flex items-center gap-2 group">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#ef5360] text-white shadow-md">
                <Ticket size={18} strokeWidth={2.4} />
              </span>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Tix<span className="text-[#ef5360]">Flow</span>
              </span>
            </Link>

            <p className="text-xs leading-relaxed text-gray-300 max-w-sm">
              68 Innovation Way, Phaya Thai, Bangkok 10400
              <br />
              Empowering organizers &amp; attendees with seamless event ticketing, registration, and memorable live experiences.
            </p>

            {/* Social media icons */}
            <div className="flex items-center gap-2 pt-2">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-btn"
                  aria-label={item.label}
                >
                  <span className="text-sm font-bold">{item.symbol}</span>
                </a>
              ))}
            </div>

            {/* Mobile App Download badges */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="https://apps.apple.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 hover:border-white/30 transition-colors"
              >
                <span className="text-lg"></span>
                <div className="text-left">
                  <div className="text-[9px] text-gray-400 uppercase leading-none">
                    Download on the
                  </div>
                  <div className="text-xs font-bold text-white leading-tight">App Store</div>
                </div>
              </a>

              <a
                href="https://play.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 hover:border-white/30 transition-colors"
              >
                <span className="text-sm">▶</span>
                <div className="text-left">
                  <div className="text-[9px] text-gray-400 uppercase leading-none">Get it on</div>
                  <div className="text-xs font-bold text-white leading-tight">Google Play</div>
                </div>
              </a>
            </div>
          </div>

          {/* Column 2: Navigation Links (3 cols on lg) */}
          <FooterLinkColumns
            isCustomer={isCustomer}
            isOrganizer={isOrganizer}
            isAdmin={isAdmin}
          />

          {/* Column 3: Newsletter & Help Center (4 cols on lg) */}
          <FooterNewsletterSupport />
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-white/10 bg-black/30 py-4 text-xs text-gray-400">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-3">
          <div>
            Copyright &copy; {new Date().getFullYear()} TixFlow Co., Ltd. All Rights Reserved.
          </div>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Cookie Preferences
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
