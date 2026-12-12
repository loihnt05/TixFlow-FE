"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight, RotateCcw, Search, X } from "lucide-react";
import { BlogTopBar } from "./blog-top-bar";
import { BlogNavHeader } from "./blog-nav-header";
import { MainSlider } from "./main-slider";
import { EditorsPicksSection } from "./editors-picks-section";
import { BlogFooter } from "./blog-footer";
import {
  MagazineSectionHeader,
  ZipeventEditorialCard,
  ZipeventHorizontalCard,
} from "./article-editorial-cards";
import { ArticlesSidebar } from "./articles-sidebar";
import {
  getArticles,
  getFeaturedArticles,
  getArticlesByEditorialSection,
  blogSidebarCategories,
} from "@/lib/mock/articles";

interface ArticlesListViewProps {
  initialTab?: string;
  initialCategory?: string;
  initialQuery?: string;
}

export function ArticlesListView({
  initialTab,
  initialCategory,
  initialQuery = "",
}: ArticlesListViewProps) {
  const allArticles = useMemo(() => getArticles(), []);
  const heroArticles = useMemo(() => getFeaturedArticles(5), []);
  const editorsPicks = useMemo(
    () => getArticlesByEditorialSection("Editors' Picks", 5),
    [],
  );
  const whatsOnArticles = useMemo(
    () => getArticlesByEditorialSection("What's On", 3),
    [],
  );
  const videoArticles = useMemo(
    () => getArticlesByEditorialSection("Videos", 3),
    [],
  );
  const artEntArticles = useMemo(
    () => getArticlesByEditorialSection("Art & Entertainment", 3),
    [],
  );
  const itGadgetArticles = useMemo(
    () => getArticlesByEditorialSection("IT & Gadget", 3),
    [],
  );
  const eventNewsArticles = useMemo(
    () => getArticlesByEditorialSection("Event News", 3),
    [],
  );
  const foodTravelArticles = useMemo(
    () => getArticlesByEditorialSection("Food & Travel", 3),
    [],
  );
  const guidelineArticles = useMemo(
    () => getArticlesByEditorialSection("Event Guidelines", 4),
    [],
  );
  const healthBeautyArticles = useMemo(
    () => getArticlesByEditorialSection("Health & Beauty", 3),
    [],
  );
  const lifestyleArticles = useMemo(
    () => getArticlesByEditorialSection("Lifestyles", 3),
    [],
  );

  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    if (initialCategory) return initialCategory;
    if (initialTab === "organizer") return "Event Guidelines";
    return "all";
  });
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [searchOpen, setSearchOpen] = useState(Boolean(initialQuery));
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const filterAnchorRef = useRef<HTMLDivElement | null>(null);

  const isFiltered =
    selectedCategory !== "all" || searchQuery.trim().length > 0;

  const filteredArticles = useMemo(() => {
    return allArticles.filter((article) => {
      if (selectedCategory !== "all") {
        const target = selectedCategory.toLowerCase();
        const catMatch = article.category.toLowerCase() === target;
        const secMatch = article.editorialSection?.toLowerCase() === target;
        const organizerMatch =
          target === "event guidelines" && article.tab === "organizer";
        if (!catMatch && !secMatch && !organizerMatch) {
          return false;
        }
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const text = `${article.title} ${article.excerpt} ${article.author.name} ${article.category} ${article.tags.join(" ")}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [allArticles, selectedCategory, searchQuery]);

  const selectCategoryAndScroll = (category: string) => {
    setSelectedCategory(category);
    setTimeout(() => {
      filterAnchorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  };

  const toggleSearchDrawer = () => {
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => searchInputRef.current?.focus(), 80);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-white text-[#191919]">
      {/* 1. Slim Black 'TRENDING NOW' Ticker Bar */}
      <BlogTopBar hotArticles={heroArticles} />

      {/* 2. White Centered Editorial Navigation Bar */}
      <BlogNavHeader
        categories={["all", ...blogSidebarCategories]}
        editorsPickPreviews={editorsPicks}
        onSelectCategory={selectCategoryAndScroll}
        onOpenSearch={toggleSearchDrawer}
      />

      {/* Optional Slide-Down Search Bar */}
      {searchOpen && (
        <div className="border-b border-gray-100 bg-[#FAF9FB] py-3.5">
          <div className="container max-w-[1160px] flex items-center gap-3">
            <Search size={17} className="text-[#ef5360] shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type keywords to search stories, guides, or authors..."
              className="flex-1 bg-transparent text-sm font-normal text-[#191919] placeholder:text-gray-400 outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-xs font-medium text-gray-400 hover:text-gray-700"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="grid h-7 w-7 place-items-center rounded-full text-gray-400 hover:bg-gray-200/70 hover:text-gray-700"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* 3. Full-Bleed 3-Panel Editorial Banner Slider */}
      <MainSlider articles={heroArticles} />

      {/* Instant Filter / Search Results Panel when user picks a category or searches */}
      <div ref={filterAnchorRef}>
        {isFiltered && (
          <section className="border-b border-gray-100 bg-[#FAF8FA] py-10">
            <div className="container max-w-[1160px]">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
                <div className="relative">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-[#191919]">
                    {selectedCategory !== "all"
                      ? `CATEGORY: ${selectedCategory}`
                      : `SEARCH RESULTS`}
                    {searchQuery.trim() ? ` — "${searchQuery.trim()}"` : ""} (
                    {filteredArticles.length})
                  </h2>
                  <span className="absolute -bottom-[13px] left-0 h-[2px] w-28 bg-[#ef5360]" />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearchQuery("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white border border-gray-200 px-3.5 py-1 text-xs font-medium text-[#ef5360] shadow-sm hover:border-[#ef5360]"
                >
                  <RotateCcw size={12} />
                  <span>Back to Full Magazine</span>
                </button>
              </div>

              {filteredArticles.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 bg-white py-12 text-center">
                  <p className="text-sm font-medium text-gray-700">
                    No stories matched your filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory("all");
                      setSearchQuery("");
                    }}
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
        )}
      </div>

      {/* 4. EDITORS' PICKS (Asymmetrical 1 + 2x2 Magazine Grid) */}
      <EditorsPicksSection
        articles={editorsPicks}
        onViewAll={() => selectCategoryAndScroll("Editors' Picks")}
      />

      {/* 5. Full-Width 3-Column Section: WHAT'S ON & CULTURE */}
      <section className="py-6 sm:py-8">
        <div className="container max-w-[1160px]">
          <MagazineSectionHeader
            title="WHAT'S ON & CULTURE"
            onViewAll={() => selectCategoryAndScroll("Event Explore")}
          />
          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {whatsOnArticles.map((article) => (
              <ZipeventEditorialCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Full-Width 3-Column Section: VIDEOS */}
      <section className="py-6 sm:py-8">
        <div className="container max-w-[1160px]">
          <MagazineSectionHeader
            title="VIDEOS"
            onViewAll={() => selectCategoryAndScroll("Videos")}
          />
          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {videoArticles.map((article) => (
              <ZipeventEditorialCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Quick Discovery Box (matching Zipevent's soft gray 3-row chevron box) */}
      <div className="container max-w-[1160px] my-6">
        <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-[#F4F6F9]">
          <div className="border-b border-gray-200/70 px-5 py-3 text-xs font-semibold text-[#191919]">
            Explore More on TixFlow
          </div>
          <div className="divide-y divide-gray-200/70 bg-white">
            <Link
              href="/events"
              className="flex items-center justify-between px-5 py-3 text-xs font-normal text-gray-600 transition-colors hover:bg-gray-50 hover:text-[#ef5360]"
            >
              <span>Discover Upcoming Events &amp; Exhibitions</span>
              <ChevronRight size={15} className="text-gray-400" />
            </Link>
            <Link
              href="/events?category=music"
              className="flex items-center justify-between px-5 py-3 text-xs font-normal text-gray-600 transition-colors hover:bg-gray-50 hover:text-[#ef5360]"
            >
              <span>Book Live Concerts, Musicals &amp; Fanmeetings</span>
              <ChevronRight size={15} className="text-gray-400" />
            </Link>
            <Link
              href="/events?category=entertainment"
              className="flex items-center justify-between px-5 py-3 text-xs font-normal text-gray-600 transition-colors hover:bg-gray-50 hover:text-[#ef5360]"
            >
              <span>Browse Arthouse Cinema &amp; Film Screenings</span>
              <ChevronRight size={15} className="text-gray-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* 8. Lower 2-Column Editorial Feed + Sticky Right Sidebar */}
      <div className="container max-w-[1160px] pt-6">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_310px]">
          {/* Left Main Editorial Feed */}
          <div className="space-y-12 min-w-0">
            {/* ART & ENTERTAINMENT */}
            <section id="art-entertainment">
              <MagazineSectionHeader
                title="ART & ENTERTAINMENT"
                onViewAll={() => selectCategoryAndScroll("Art & Entertainment")}
              />
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                {artEntArticles.map((article) => (
                  <ZipeventEditorialCard
                    key={article.id}
                    article={article}
                    compact
                  />
                ))}
              </div>
            </section>

            {/* IT & GADGET */}
            <section>
              <MagazineSectionHeader
                title="IT & GADGET"
                onViewAll={() => selectCategoryAndScroll("IT & Gadget")}
              />
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                {itGadgetArticles.map((article) => (
                  <ZipeventEditorialCard
                    key={article.id}
                    article={article}
                    compact
                  />
                ))}
              </div>
            </section>

            {/* EVENT NEWS */}
            <section>
              <MagazineSectionHeader
                title="EVENT NEWS"
                onViewAll={() => selectCategoryAndScroll("Event News")}
              />
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                {eventNewsArticles.map((article) => (
                  <ZipeventEditorialCard
                    key={article.id}
                    article={article}
                    compact
                  />
                ))}
              </div>
            </section>

            {/* FOOD & TRAVEL */}
            <section>
              <MagazineSectionHeader
                title="FOOD & TRAVEL"
                onViewAll={() => selectCategoryAndScroll("Food & Travel")}
              />
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                {foodTravelArticles.map((article) => (
                  <ZipeventEditorialCard
                    key={article.id}
                    article={article}
                    compact
                  />
                ))}
              </div>
            </section>

            {/* EVENT GUIDELINES — Horizontal List Layout matching blog.zipeventapp.com */}
            <section id="event-guidelines">
              <MagazineSectionHeader
                title="EVENT GUIDELINES"
                onViewAll={() => selectCategoryAndScroll("Event Guidelines")}
              />
              <div className="space-y-6">
                {guidelineArticles.map((article) => (
                  <ZipeventHorizontalCard key={article.id} article={article} />
                ))}
              </div>
            </section>

            {/* HEALTH & BEAUTY */}
            <section>
              <MagazineSectionHeader
                title="HEALTH & BEAUTY"
                onViewAll={() => selectCategoryAndScroll("Health & Beauty")}
              />
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                {healthBeautyArticles.map((article) => (
                  <ZipeventEditorialCard
                    key={article.id}
                    article={article}
                    compact
                  />
                ))}
              </div>
            </section>

            {/* LIFESTYLES */}
            <section>
              <MagazineSectionHeader
                title="LIFESTYLES"
                onViewAll={() => selectCategoryAndScroll("Lifestyles")}
              />
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                {lifestyleArticles.map((article) => (
                  <ZipeventEditorialCard
                    key={article.id}
                    article={article}
                    compact
                  />
                ))}
              </div>
            </section>
          </div>

          {/* Right Sticky Sidebar matching blog.zipeventapp.com */}
          <ArticlesSidebar
            selectedCategory={selectedCategory}
            onSelectCategory={selectCategoryAndScroll}
          />
        </div>
      </div>

      {/* 9. Classic Dark 3-Column Magazine Footer */}
      <div className="mt-20">
        <BlogFooter />
      </div>
    </div>
  );
}
