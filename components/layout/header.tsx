"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, PlusCircle, Ticket, X } from "lucide-react";
import { useKeycloakAuth } from "@/components/auth-provider";
import { HeaderDesktopNav } from "@/components/layout/header-desktop-nav";
import { HeaderMobileDrawer } from "@/components/layout/header-mobile-drawer";
import { HeaderUserMenu } from "@/components/layout/header-user-menu";

interface LanguageOption {
  code: string;
  name: string;
  flag: string;
}

const languages: LanguageOption[] = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "th", name: "ไทย", flag: "🇹🇭" },
  { code: "vi", name: "Tiếng Việt", flag: "🇻🇳" },
];

export function Header() {
  const pathname = usePathname();
  const auth = useKeycloakAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState<LanguageOption>(languages[0]);
  const user = auth.authenticated
    ? {
        name: String(auth.tokenParsed?.name ?? auth.tokenParsed?.preferred_username ?? "Account"),
        email: String(auth.tokenParsed?.email ?? ""),
      }
    : null;
  const isCustomer = auth.roles.includes("Customer");
  const isOrganizer = auth.roles.includes("Organizer");
  const isAdmin = auth.roles.includes("Admin");

  const langRef = useRef<HTMLDivElement>(null);

  // Handle clicking outside dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setLangDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Prevent scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Blog / Articles magazine index pages render their own standalone Zipevent Blog header
  if (pathname === "/blog" || pathname === "/articles") {
    return null;
  }

  return (
    <>
      <header className="site-navbar">
        <div className="container flex h-full items-center justify-between gap-4">
          {/* Left: Brand Logo & Main Nav */}
          <div className="flex items-center gap-7">
            <Link href="/" aria-label="TixFlow home" className="brand-mark group">
              <span className="brand-symbol group-hover:scale-105 transition-transform">
                <Ticket size={18} strokeWidth={2.4} />
              </span>
              <span className="flex items-center tracking-tight">
                <span className="font-extrabold text-[#2B212B]">Tix</span>
                <span className="font-extrabold text-[#ef5360]">Flow</span>
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <HeaderDesktopNav
              pathname={pathname}
              isOrganizer={isOrganizer}
              isAdmin={isAdmin}
            />
          </div>

          {/* Right: Actions, Language & Auth */}
          <div className="flex items-center gap-3">
            {/* Organizer Call-to-action button */}
            {isOrganizer && (
              <Link
                href="/organizer/events/create"
                className="container-for-organizer !hidden sm:!inline-flex"
              >
                <PlusCircle size={15} />
                <span>Create Event</span>
              </Link>
            )}

            {/* Vertical divider */}
            <div className="hidden sm:block h-6 w-px bg-gray-200" />

            {/* Language Selector */}
            <div className="relative" ref={langRef}>
              <button
                type="button"
                onClick={() => setLangDropdownOpen((prev) => !prev)}
                className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                aria-expanded={langDropdownOpen}
                aria-label="Select Language"
              >
                <span className="text-sm">{selectedLang.flag}</span>
                <span className="hidden md:inline">{selectedLang.name}</span>
                <ChevronDown
                  size={12}
                  className={`text-gray-400 transition-transform ${langDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-36 rounded-xl border border-gray-100 bg-white py-1.5 shadow-lg z-50 animate-in fade-in duration-150">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setSelectedLang(lang);
                        setLangDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-xs font-medium transition-colors ${
                        selectedLang.code === lang.code
                          ? "bg-[#FFEFF0] font-bold text-[#ef5360]"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.name}</span>
                      </span>
                      {selectedLang.code === lang.code && <span className="text-[#ef5360]">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* User Profile / Log In */}
            <HeaderUserMenu
              ready={auth.ready}
              user={user}
              isCustomer={isCustomer}
              isOrganizer={isOrganizer}
              isAdmin={isAdmin}
              onLogout={() => void auth.logout()}
            />

            {/* Mobile Menu Hamburger */}
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="grid h-9 w-9 place-items-center rounded-lg text-gray-600 hover:bg-gray-100 md:hidden transition-colors"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <HeaderMobileDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        user={user}
        isCustomer={isCustomer}
        isOrganizer={isOrganizer}
        isAdmin={isAdmin}
        onLogout={() => void auth.logout()}
      />
    </>
  );
}
