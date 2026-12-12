"use client";

import { useMemo, useRef, useState } from "react";
import { BlogTopBar } from "./blog-top-bar";
import { BlogNavHeader } from "./blog-nav-header";
import { MainSlider } from "./main-slider";
import { EditorsPicksSection } from "./editors-picks-section";
import { BlogFooter } from "./blog-footer";
import {
  MagazineSectionHeader,
  ZipeventHorizontalCard,
} from "./article-editorial-cards";
import { ArticlesSidebar } from "./articles-sidebar";
import {
  ArticlesFilteredResults,
  ArticlesQuickDiscoveryBox,
  ArticlesSearchDrawer,
  EditorialCategoryGrid,
} from "./articles-featured-blocks";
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

  const isFiltered = selectedCategory !== "all" || searchQuery.trim().length > 0;

  const filteredArticles = useMemo(() => {
    return allArticles.filter((article) => {
      if (selectedCategory !== "all") {
        const target = selectedCategory.toLowerCase();
        const catMatch = article.category.toLowerCase() === target;
        const secMatch = article.editorialSection?.toLowerCase() === target;
        const organizerMatch = target === "event guidelines" && article.tab === "organizer";
        if (!catMatch && !secMatch && !organizerMatch) {
          return false;
        }
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const text =
          `${article.title} ${article.excerpt} ${article.author.name} ${article.category} ${article.tags.join(" ")}`.toLowerCase();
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

  const resetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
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
      <ArticlesSearchDrawer
        open={searchOpen}
        searchInputRef={searchInputRef}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onClose={() => setSearchOpen(false)}
      />

      {/* 3. Full-Bleed 3-Panel Editorial Banner Slider */}
      <MainSlider articles={heroArticles} />

      {/* Instant Filter / Search Results Panel when user picks a category or searches */}
      <div ref={filterAnchorRef}>
        {isFiltered && (
          <ArticlesFilteredResults
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            filteredArticles={filteredArticles}
            onReset={resetFilters}
          />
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
          <EditorialCategoryGrid
            title="WHAT'S ON & CULTURE"
            articles={whatsOnArticles}
            onViewAll={() => selectCategoryAndScroll("Event Explore")}
          />
        </div>
      </section>

      {/* 6. Full-Width 3-Column Section: VIDEOS */}
      <section className="py-6 sm:py-8">
        <div className="container max-w-[1160px]">
          <EditorialCategoryGrid
            title="VIDEOS"
            articles={videoArticles}
            onViewAll={() => selectCategoryAndScroll("Videos")}
          />
        </div>
      </section>

      {/* 7. Quick Discovery Box (matching Zipevent's soft gray 3-row chevron box) */}
      <ArticlesQuickDiscoveryBox />

      {/* 8. Lower 2-Column Editorial Feed + Sticky Right Sidebar */}
      <div className="container max-w-[1160px] pt-6">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_310px]">
          {/* Left Main Editorial Feed */}
          <div className="space-y-12 min-w-0">
            <EditorialCategoryGrid
              id="art-entertainment"
              title="ART & ENTERTAINMENT"
              articles={artEntArticles}
              compact
              onViewAll={() => selectCategoryAndScroll("Art & Entertainment")}
            />

            <EditorialCategoryGrid
              title="IT & GADGET"
              articles={itGadgetArticles}
              compact
              onViewAll={() => selectCategoryAndScroll("IT & Gadget")}
            />

            <EditorialCategoryGrid
              title="EVENT NEWS"
              articles={eventNewsArticles}
              compact
              onViewAll={() => selectCategoryAndScroll("Event News")}
            />

            <EditorialCategoryGrid
              title="FOOD & TRAVEL"
              articles={foodTravelArticles}
              compact
              onViewAll={() => selectCategoryAndScroll("Food & Travel")}
            />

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

            <EditorialCategoryGrid
              title="HEALTH & BEAUTY"
              articles={healthBeautyArticles}
              compact
              onViewAll={() => selectCategoryAndScroll("Health & Beauty")}
            />

            <EditorialCategoryGrid
              title="LIFESTYLES"
              articles={lifestyleArticles}
              compact
              onViewAll={() => selectCategoryAndScroll("Lifestyles")}
            />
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
