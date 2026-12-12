"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { ChevronRight, RotateCcw, Search, X } from "lucide-react";
import type { Article } from "@/lib/mock/articles";
import {
  MagazineSectionHeader,
  ZipeventEditorialCard,
} from "./article-editorial-cards";

export function ArticlesSearchDrawer({
  open,
  searchInputRef,
  searchQuery,
  onSearchQueryChange,
  onClose,
}: {
  open: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="border-b border-gray-100 bg-[#FAF9FB] py-3.5">
      <div className="container max-w-[1160px] flex items-center gap-3">
        <Search size={17} className="text-[#ef5360] shrink-0" />
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          placeholder="Type keywords to search stories, guides, or authors..."
          className="flex-1 bg-transparent text-sm font-normal text-[#191919] placeholder:text-gray-400 outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchQueryChange("")}
            className="text-xs font-medium text-gray-400 hover:text-gray-700"
          >
            Clear
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="grid h-7 w-7 place-items-center rounded-full text-gray-400 hover:bg-gray-200/70 hover:text-gray-700"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}

export function ArticlesFilteredResults({
  selectedCategory,
  searchQuery,
  filteredArticles,
  onReset,
}: {
  selectedCategory: string;
  searchQuery: string;
  filteredArticles: Article[];
  onReset: () => void;
}) {
  return (
    <section className="border-b border-gray-100 bg-[#FAF8FA] py-10">
      <div className="container max-w-[1160px]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
          <div className="relative">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#191919]">
              {selectedCategory !== "all" ? `CATEGORY: ${selectedCategory}` : "SEARCH RESULTS"}
              {searchQuery.trim() ? ` — "${searchQuery.trim()}"` : ""} ({filteredArticles.length})
            </h2>
            <span className="absolute -bottom-[13px] left-0 h-[2px] w-28 bg-[#ef5360]" />
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-gray-200 px-3.5 py-1 text-xs font-medium text-[#ef5360] shadow-sm hover:border-[#ef5360]"
          >
            <RotateCcw size={12} />
            <span>Back to Full Magazine</span>
          </button>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-200 bg-white py-12 text-center">
            <p className="text-sm font-medium text-gray-700">No stories matched your filter.</p>
            <button
              type="button"
              onClick={onReset}
              className="mt-3 rounded-full bg-[#ef5360] px-5 py-2 text-xs font-medium text-white hover:bg-[#ec3746]"
            >
              Show All Stories
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {filteredArticles.map((article) => (
              <ZipeventEditorialCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const DISCOVERY_LINKS = [
  { href: "/events", label: "Discover Upcoming Events & Exhibitions" },
  { href: "/events?category=music", label: "Book Live Concerts, Musicals & Fanmeetings" },
  {
    href: "/events?category=entertainment",
    label: "Browse Arthouse Cinema & Film Screenings",
  },
];

export function ArticlesQuickDiscoveryBox() {
  return (
    <div className="container max-w-[1160px] my-6">
      <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-[#F4F6F9]">
        <div className="border-b border-gray-200/70 px-5 py-3 text-xs font-semibold text-[#191919]">
          Explore More on TixFlow
        </div>
        <div className="divide-y divide-gray-200/70 bg-white">
          {DISCOVERY_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between px-5 py-3 text-xs font-normal text-gray-600 transition-colors hover:bg-gray-50 hover:text-[#ef5360]"
            >
              <span>{item.label}</span>
              <ChevronRight size={15} className="text-gray-400" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EditorialCategoryGrid({
  id,
  title,
  articles,
  compact = false,
  onViewAll,
}: {
  id?: string;
  title: string;
  articles: Article[];
  compact?: boolean;
  onViewAll: () => void;
}) {
  return (
    <section id={id}>
      <MagazineSectionHeader title={title} onViewAll={onViewAll} />
      <div
        className={
          compact
            ? "grid grid-cols-1 gap-6 sm:grid-cols-3"
            : "grid grid-cols-1 gap-7 md:grid-cols-3"
        }
      >
        {articles.map((article) => (
          <ZipeventEditorialCard key={article.id} article={article} compact={compact} />
        ))}
      </div>
    </section>
  );
}
