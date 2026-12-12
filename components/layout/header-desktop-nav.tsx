"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Compass, Sparkles } from "lucide-react";
import { eventCategories } from "@/lib/mock/events";

interface HeaderDesktopNavProps {
  pathname: string;
  isOrganizer: boolean;
  isAdmin: boolean;
}

export function HeaderDesktopNav({
  pathname,
  isOrganizer,
  isAdmin,
}: HeaderDesktopNavProps) {
  const [eventsDropdownOpen, setEventsDropdownOpen] = useState(false);
  const eventsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (eventsRef.current && !eventsRef.current.contains(event.target as Node)) {
        setEventsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
      <Link href="/assistant" className="nav-link flex items-center gap-1.5">
        <Sparkles size={15} />
        Assistant
      </Link>

      {/* Events with dropdown */}
      <div className="relative" ref={eventsRef}>
        <button
          type="button"
          onClick={() => setEventsDropdownOpen((prev) => !prev)}
          className={`nav-link flex items-center gap-1.5 ${
            pathname.startsWith("/events") ? "text-[#ef5360] font-bold" : "text-[#4A4A4A]"
          }`}
          aria-expanded={eventsDropdownOpen}
        >
          <span>Events</span>
          <ChevronDown
            size={14}
            className={`transition-transform duration-200 ${eventsDropdownOpen ? "rotate-180" : ""}`}
          />
        </button>

        {eventsDropdownOpen && (
          <div className="absolute left-0 top-full mt-1.5 w-72 rounded-xl border border-gray-100 bg-white p-2.5 shadow-xl shadow-black/10 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="px-3 py-2 border-b border-gray-100">
              <Link
                href="/events"
                onClick={() => setEventsDropdownOpen(false)}
                className="flex items-center justify-between text-xs font-bold text-[#ef5360] hover:underline"
              >
                <span>View All Events</span>
                <Compass size={14} />
              </Link>
            </div>
            <div className="py-1 max-h-80 overflow-y-auto">
              <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Categories
              </div>
              {eventCategories.slice(0, 10).map((cat) => (
                <Link
                  key={`${cat.value}-${cat.label}`}
                  href={`/events?category=${cat.value}`}
                  onClick={() => setEventsDropdownOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-[#4A4A4A] hover:bg-[#FFEFF0] hover:text-[#ef5360] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span className="text-sm">{cat.icon}</span>
                    <span>{cat.label}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <Link
        href="/blog"
        className={`nav-link ${
          pathname.startsWith("/articles") || pathname.startsWith("/blog")
            ? "text-[#ef5360] font-semibold"
            : "text-[#4A4A4A]"
        }`}
      >
        Blog
      </Link>

      <Link href="/events?filter=store" className="nav-link text-[#4A4A4A]">
        Store
      </Link>

      {isOrganizer && (
        <Link
          href="/organizer"
          className={`nav-link ${
            pathname.startsWith("/organizer") ? "text-[#ef5360] font-bold" : "text-[#4A4A4A]"
          }`}
        >
          For Organizers
        </Link>
      )}
      {isAdmin && (
        <Link
          href="/admin"
          className={`nav-link ${
            pathname.startsWith("/admin") ? "text-[#ef5360] font-bold" : "text-[#4A4A4A]"
          }`}
        >
          Admin
        </Link>
      )}
    </nav>
  );
}
