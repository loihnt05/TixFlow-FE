"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Mail, Search, Share2, X } from "lucide-react";
import { BlogTopBar } from "./blog-top-bar";
import { BlogNavHeader } from "./blog-nav-header";
import { BlogFooter } from "./blog-footer";
import {
  ArticleDetailBody,
  ArticleFloatingShareRail,
} from "./article-detail-body";
import { ArticleDetailFooter } from "./article-detail-footer";
import {
  blogSidebarCategories,
  formatArticleDate,
  getArticlesByEditorialSection,
  getFeaturedArticles,
  type Article,
} from "@/lib/mock/articles";

interface ArticleDetailViewProps {
  article: Article;
  related: Article[];
}

export function ArticleDetailView({ article, related }: ArticleDetailViewProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(article.likes ?? 0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const hotArticles = useMemo(() => getFeaturedArticles(6), []);
  const editorsPickPreviews = useMemo(
    () => getArticlesByEditorialSection("Editors' Picks", 4),
    []
  );

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleToggleLike = () => {
    setLiked((prev) => {
      const next = !prev;
      setLikeCount((count) => (next ? count + 1 : Math.max(0, count - 1)));
      return next;
    });
  };

  const handleSelectCategory = (category: string) => {
    if (category === "all") {
      router.push("/blog");
    } else {
      router.push(`/blog?category=${encodeURIComponent(category)}`);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/blog?q=${encodeURIComponent(searchQuery.trim())}`);
    }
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

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://blog.tixflow.app/blog/${article.slug}`;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(article.title);

  return (
    <div className="min-h-screen bg-white text-[#191919]">
      {/* 1. Top Dark 'TRENDING NOW' Ticker Bar (matches blog.zipeventapp.com) */}
      <BlogTopBar hotArticles={hotArticles} />

      {/* 2. Sticky Editorial Navigation Bar */}
      <BlogNavHeader
        categories={["all", ...blogSidebarCategories]}
        editorsPickPreviews={editorsPickPreviews}
        onSelectCategory={handleSelectCategory}
        onOpenSearch={toggleSearchDrawer}
      />

      {/* Optional Slide-Down Search Bar */}
      {searchOpen && (
        <form
          onSubmit={handleSearchSubmit}
          className="border-b border-gray-100 bg-[#FAF9FB] py-3.5"
        >
          <div className="container max-w-[1160px] flex items-center gap-3">
            <Search size={17} className="text-[#ef5360] shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type keywords and press Enter to search articles..."
              className="flex-1 bg-transparent text-sm font-normal text-[#191919] placeholder:text-gray-400 outline-none"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="grid h-7 w-7 place-items-center rounded-full text-gray-400 hover:bg-gray-200/70 hover:text-gray-700"
            >
              <X size={15} />
            </button>
          </div>
        </form>
      )}

      {/* 3. Main Single-Magazine Container */}
      <div className="container max-w-[1160px] pt-7 pb-16 sm:pt-10">
        {/* Post Top Header (.single-magazine .post-top) */}
        <div className="post-top mb-7 border-b border-gray-100 pb-6">
          <Link
            href={`/blog?category=${encodeURIComponent(article.category)}`}
            className="inline-block rounded-[2px] bg-[#e31e24] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-white transition-opacity hover:opacity-90"
          >
            {article.category}
          </Link>

          <h1 className="mt-3.5 text-2xl font-bold leading-[1.32] tracking-tight text-[#191919] sm:text-3xl md:text-[34px]">
            {article.title}
          </h1>

          {/* Post Meta Left + Post Share B Right */}
          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider text-gray-400">
              <span>
                By{" "}
                <Link
                  href={`/blog?q=${encodeURIComponent(article.author.name)}`}
                  className="font-semibold text-[#ef5360] hover:underline"
                >
                  {article.author.name}
                </Link>
              </span>
              <span className="inline-block h-[1px] w-2.5 bg-gray-300" />
              <time dateTime={article.publishedAt}>
                {formatArticleDate(article.publishedAt)}
              </time>
              <span className="inline-block h-[1px] w-2.5 bg-gray-300" />
              <span>{article.readMinutes} Mins Read</span>
            </div>

            {/* Top Rectangular Share Buttons (.post-share-b matching Zipevent) */}
            <div className="flex flex-wrap items-center gap-1.5">
              <a
                href={`https://www.facebook.com/sharer.php?u=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Share on Facebook"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[2px] bg-[#3b5998] px-4 text-xs font-medium text-white transition-opacity hover:opacity-90 sm:w-[120px]"
              >
                <span className="font-bold">f</span>
                <span>Facebook</span>
              </a>

              <a
                href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Share on Twitter"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[2px] bg-[#1da1f2] px-4 text-xs font-medium text-white transition-opacity hover:opacity-90 sm:w-[120px]"
              >
                <span className="font-bold">𝕏</span>
                <span>Twitter</span>
              </a>

              <a
                href={`https://social-plugins.line.me/lineit/share?url=${encodedUrl}&text=${encodedTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Share on LINE"
                className="inline-flex h-10 w-[50px] items-center justify-center rounded-[2px] bg-[#06c755] text-[12px] font-bold tracking-tight text-white transition-opacity hover:opacity-90"
              >
                LINE
              </a>

              <a
                href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Share on LinkedIn"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] bg-[#0077b5] text-xs font-bold text-white transition-opacity hover:opacity-90"
              >
                in
              </a>

              <a
                href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
                title="Share via Email"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] bg-[#222222] text-white transition-opacity hover:opacity-90"
              >
                <Mail size={14} />
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                title="Copy article link"
                aria-label="Copy article link"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-gray-200 bg-gray-50 text-gray-700 transition-colors hover:border-[#ef5360] hover:text-[#ef5360]"
              >
                {copied ? (
                  <Check size={14} className="text-emerald-600" />
                ) : (
                  <Share2 size={14} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 4. Focused Editorial Column (.col-8.main-content) */}
        <article className="mx-auto max-w-[780px]">
          {/* Featured Image (1170x612 / 1.91:1 uncropped ratio) */}
          <header className="mb-8">
            <div className="overflow-hidden bg-gray-100">
              <img
                src={article.coverImage}
                alt={article.title}
                className="h-auto w-full object-cover"
              />
            </div>
          </header>

          {/* Body Content + Sticky Floating Left Share Rail */}
          <div className="relative">
            <ArticleFloatingShareRail
              encodedUrl={encodedUrl}
              encodedTitle={encodedTitle}
            />
            <ArticleDetailBody article={article} />
          </div>

          <ArticleDetailFooter
            article={article}
            related={related}
            liked={liked}
            likeCount={likeCount}
            onToggleLike={handleToggleLike}
            encodedUrl={encodedUrl}
            encodedTitle={encodedTitle}
          />
        </article>
      </div>

      {/* 10. Classic Dark 3-Column Magazine Footer */}
      <BlogFooter />
    </div>
  );
}
