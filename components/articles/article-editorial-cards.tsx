"use client";

import Link from "next/link";
import { Heart, Mail } from "lucide-react";
import { formatArticleDate, type Article } from "@/lib/mock/articles";

export function MagazineSectionHeader({
  title,
  onViewAll,
}: {
  title: string;
  onViewAll?: () => void;
}) {
  return (
    <div className="relative mb-6 flex items-center justify-between border-b border-gray-200 pb-2.5">
      <h2 className="text-[13.5px] font-semibold uppercase tracking-wider text-[#191919]">
        {title}
      </h2>
      <span className="absolute -bottom-[1px] left-0 h-[2px] w-24 bg-[#ef5360]" />

      {onViewAll && (
        <button
          type="button"
          onClick={onViewAll}
          className="text-[10.5px] font-normal uppercase tracking-widest text-gray-400 transition-colors hover:text-[#ef5360]"
        >
          VIEW ALL
        </button>
      )}
    </div>
  );
}

export function SidebarWidgetHeader({ title }: { title: string }) {
  return (
    <div className="relative mb-4 border-b border-gray-200 pb-2">
      <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[#191919]">
        {title}
      </h3>
      <span className="absolute -bottom-[1px] left-0 h-[2px] w-16 bg-[#ef5360]" />
    </div>
  );
}

export function ZipeventShareBar({ likes = 0 }: { likes?: number }) {
  return (
    <div className="mt-3.5 flex items-center justify-center gap-2.5 rounded-full border border-gray-100 px-3 py-1.5 text-[10.5px] text-gray-400">
      <span className="inline-flex items-center gap-1 pr-2 border-r border-gray-200 text-gray-500">
        <Heart size={11} className="text-gray-400" />
        <span>{likes}</span>
      </span>
      <span className="font-semibold hover:text-[#191919]">f</span>
      <span className="font-semibold hover:text-[#191919]">𝕏</span>
      <span className="text-[9.5px] font-semibold hover:text-[#191919]">LINE</span>
      <span className="font-semibold hover:text-[#191919]">in</span>
      <Mail size={11} className="hover:text-[#191919]" />
    </div>
  );
}

export function ZipeventEditorialCard({
  article,
  compact = false,
}: {
  article: Article;
  compact?: boolean;
}) {
  return (
    <article className="flex flex-col justify-between">
      <Link href={`/blog/${article.slug}`} className="group block">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
          <img
            src={article.coverImage}
            alt={article.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <span className="absolute bottom-0 left-0 bg-[#191919]/90 px-2 py-0.5 text-[9.5px] font-medium uppercase tracking-wider text-white">
            {article.category}
          </span>
        </div>

        <h3
          className={`mt-3 line-clamp-2 font-semibold leading-snug text-[#191919] transition-colors group-hover:text-[#ef5360] ${
            compact ? "text-[14px]" : "text-[15px]"
          }`}
        >
          {article.title}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] uppercase tracking-wider text-gray-400">
          <span>BY</span>
          <span className="font-medium text-[#ef5360]">
            {article.author.name}
          </span>
          <span>•</span>
          <span>{formatArticleDate(article.publishedAt)}</span>
          <span>•</span>
          <span>{article.readMinutes} MINS READ</span>
        </div>
      </Link>

      <ZipeventShareBar likes={article.likes ?? 0} />
    </article>
  );
}

export function ZipeventHorizontalCard({ article }: { article: Article }) {
  return (
    <article className="grid grid-cols-1 gap-4 border-b border-gray-100 pb-6 sm:grid-cols-[230px_1fr] sm:gap-6">
      <Link
        href={`/blog/${article.slug}`}
        className="group relative aspect-[16/10] w-full overflow-hidden bg-gray-100 block"
      >
        <img
          src={article.coverImage}
          alt={article.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-col justify-between">
        <Link href={`/blog/${article.slug}`} className="group block">
          <h3 className="line-clamp-2 text-[15.5px] font-semibold leading-snug text-[#191919] transition-colors group-hover:text-[#ef5360]">
            {article.title}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-wider text-gray-400">
            <span>BY</span>
            <span className="font-medium text-[#ef5360]">
              {article.author.name}
            </span>
            <span>•</span>
            <span>{formatArticleDate(article.publishedAt)}</span>
            <span>•</span>
            <span>{article.readMinutes} MINS READ</span>
          </div>
        </Link>

        <div className="self-start">
          <ZipeventShareBar likes={article.likes ?? 0} />
        </div>
      </div>
    </article>
  );
}
