"use client";

import Link from "next/link";
import {
  BarChart3,
  ChevronRight,
  Megaphone,
  Plus,
  QrCode,
  Ticket,
} from "lucide-react";
import { blogSidebarCategories } from "@/lib/mock/articles";
import { SidebarWidgetHeader } from "./article-editorial-cards";

interface ArticlesSidebarProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export function ArticlesSidebar({
  selectedCategory,
  onSelectCategory,
}: ArticlesSidebarProps) {
  return (
    <aside className="space-y-8 lg:sticky lg:top-24">
      {/* Widget 1: Advertise / Content Marketing Card */}
      <div>
        <SidebarWidgetHeader title="ADVERTISE WITH US" />
        <div className="rounded-xl border border-[#F5E1DA] bg-gradient-to-b from-[#FFF6F2] via-[#FFF9F6] to-[#FFF2EC] p-6 text-center">
          <div className="text-[11px] font-medium uppercase tracking-widest text-[#ef5360]">
            TixFlow Media Studio
          </div>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-[#2B212B]">
            CONTENT MARKETING
          </h3>
          <p className="mt-1 text-xs font-normal text-gray-500">
            Promote concerts, exhibitions &amp; brand activations across SEA
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-lg bg-white/90 p-3 shadow-xs">
              <Megaphone size={18} className="mx-auto text-[#ef5360]" />
              <div className="mt-1.5 text-[10px] font-medium uppercase text-[#2B212B]">
                Featured Story
              </div>
            </div>
            <div className="rounded-lg bg-white/90 p-3 shadow-xs">
              <Ticket size={18} className="mx-auto text-[#ef5360]" />
              <div className="mt-1.5 text-[10px] font-medium uppercase text-[#2B212B]">
                Ticket Push
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-full bg-[#2B212B] px-4 py-2 text-[11px] font-medium text-white">
            media@tixflow.app
          </div>
        </div>
      </div>

      {/* Widget 2: What is TixFlow? */}
      <div>
        <SidebarWidgetHeader title="WHAT IS TIXFLOW?" />
        <p className="text-xs font-normal leading-relaxed text-gray-500">
          TixFlow connects curious audiences with concerts, arthouse films,
          immersive art museums, and conferences — powered by instant QR
          ticketing and real-time venue check-in.
        </p>
      </div>

      {/* Widget 3: Our Services & Solutions */}
      <div>
        <SidebarWidgetHeader title="OUR SERVICES & SOLUTIONS" />
        <div className="overflow-hidden rounded-xl bg-gradient-to-b from-[#3A242B] via-[#532E38] to-[#2B1D24] p-6 text-white shadow-md">
          <div className="text-center">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-white">
              OUR SERVICES &amp; SOLUTIONS
            </h4>
            <p className="mt-1 text-[11px] font-normal text-white/70">
              End-to-end event technology by TixFlow
            </p>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex items-center gap-3 rounded-lg bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
              <Ticket size={16} className="shrink-0 text-[#ff858f]" />
              <div className="text-xs font-normal text-white/95">
                Registration &amp; Ticket-Selling System
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
              <QrCode size={16} className="shrink-0 text-[#ffb27d]" />
              <div className="text-xs font-normal text-white/95">
                On-Site QR &amp; Smart Gate Check-In
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
              <BarChart3 size={16} className="shrink-0 text-emerald-300" />
              <div className="text-xs font-normal text-white/95">
                Live Sales &amp; Audience Analytics
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Widget 4: Quick Tag Links */}
      <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-[#F4F6F9]">
        <div className="border-b border-gray-200/70 px-4 py-2.5 text-xs font-semibold text-[#191919]">
          Popular Event Tags
        </div>
        <div className="divide-y divide-gray-200/70 bg-white">
          <Link
            href="/events?category=music"
            className="flex items-center justify-between px-4 py-2.5 text-xs font-normal text-gray-600 hover:bg-gray-50 hover:text-[#ef5360]"
          >
            <span>CONCERT</span>
            <ChevronRight size={14} className="text-gray-400" />
          </Link>
          <Link
            href="/events?category=art"
            className="flex items-center justify-between px-4 py-2.5 text-xs font-normal text-gray-600 hover:bg-gray-50 hover:text-[#ef5360]"
          >
            <span>EXHIBITION</span>
            <ChevronRight size={14} className="text-gray-400" />
          </Link>
          <Link
            href="/events?category=entertainment"
            className="flex items-center justify-between px-4 py-2.5 text-xs font-normal text-gray-600 hover:bg-gray-50 hover:text-[#ef5360]"
          >
            <span>CINEMA &amp; FILM</span>
            <ChevronRight size={14} className="text-gray-400" />
          </Link>
        </div>
      </div>

      {/* Widget 5: CATEGORIES List matching blog.zipeventapp.com */}
      <div>
        <div className="mb-3 border border-gray-200 py-2 text-center text-[11px] font-semibold uppercase tracking-widest text-[#191919]">
          CATEGORIES
        </div>
        <ul className="divide-y divide-gray-100">
          {blogSidebarCategories.map((cat) => {
            const active =
              selectedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className={`flex w-full items-center gap-2.5 py-2.5 text-left text-xs transition-colors hover:text-[#ef5360] ${
                    active
                      ? "font-semibold text-[#ef5360]"
                      : "font-normal text-gray-600"
                  }`}
                >
                  <Plus size={11} className="text-[#ef5360] shrink-0" />
                  <span>{cat}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
