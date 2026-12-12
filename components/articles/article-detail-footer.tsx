"use client";

import Link from "next/link";
import { Heart, Mail, Sparkles } from "lucide-react";
import { OrganizerOnly } from "@/components/organizer-only";
import { formatArticleDate, type Article } from "@/lib/mock/articles";

interface ArticleDetailFooterProps {
  article: Article;
  related: Article[];
  liked: boolean;
  likeCount: number;
  onToggleLike: () => void;
  encodedUrl: string;
  encodedTitle: string;
}

export function ArticleDetailFooter({
  article,
  related,
  liked,
  likeCount,
  onToggleLike,
  encodedUrl,
  encodedTitle,
}: ArticleDetailFooterProps) {
  return (
    <>
      {/* 6. Post Footer (.the-post-foot): Tags & Centered Share Pill */}
      <div className="the-post-foot mt-10 border-t border-gray-200 pt-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          {/* Tag pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {article.tags.map((tag) => (
              <Link
                key={tag}
                href={`/blog?q=${encodeURIComponent(tag)}`}
                className="rounded-[3px] bg-[#f0f0f0] px-3 py-1 text-xs font-normal text-[#505050] transition-colors hover:bg-[#e31e24] hover:text-white"
              >
                #{tag}
              </Link>
            ))}
          </div>

          {/* Rounded Share & Like Pill (.post-share-icons) */}
          <div className="inline-flex items-center gap-3 rounded-full border border-gray-200 px-4 py-1.5 text-xs text-gray-500">
            <button
              type="button"
              onClick={onToggleLike}
              className={`inline-flex items-center gap-1 border-r border-gray-200 pr-3 font-medium transition-colors ${
                liked ? "text-[#e31e24]" : "text-gray-500 hover:text-[#e31e24]"
              }`}
            >
              <Heart
                size={13}
                className={liked ? "fill-[#e31e24] text-[#e31e24]" : ""}
              />
              <span>{likeCount}</span>
            </button>
            <a
              href={`https://www.facebook.com/sharer.php?u=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold hover:text-[#3b5998]"
              title="Facebook"
            >
              f
            </a>
            <a
              href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold hover:text-[#1da1f2]"
              title="Twitter"
            >
              𝕏
            </a>
            <a
              href={`https://social-plugins.line.me/lineit/share?url=${encodedUrl}&text=${encodedTitle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[9px] font-extrabold text-[#06c755] hover:opacity-80"
              title="LINE"
            >
              LINE
            </a>
            <a
              href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
              className="hover:text-[#191919]"
              title="Email"
            >
              <Mail size={12} />
            </a>
            <a
              href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold hover:text-[#0077b5]"
              title="LinkedIn"
            >
              in
            </a>
          </div>
        </div>
      </div>

      {/* 7. Author Box (.author-box-b) */}
      <div className="author-box-b mt-8 flex flex-col items-center gap-5 border border-gray-200/90 bg-[#FAFAFA] p-6 text-center sm:flex-row sm:items-start sm:text-left">
        <img
          src={article.author.avatar}
          alt={article.author.name}
          className="h-20 w-20 shrink-0 rounded-full object-cover ring-2 ring-white shadow-xs"
        />
        <div className="min-w-0 flex-1">
          <Link
            href={`/blog?q=${encodeURIComponent(article.author.name)}`}
            className="text-base font-bold text-[#191919] hover:text-[#ef5360]"
          >
            {article.author.name}
          </Link>
          <div className="mt-0.5 text-xs font-medium text-[#ef5360]">
            {article.author.role}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-gray-500">
            Curating live concerts, contemporary art exhibitions, and practical
            event technology guides across Southeast Asia on TixFlow.
          </p>
        </div>
      </div>

      {/* 8. Related Posts Grid (.related-posts.grid-3: 6 posts in 2x3 grid) */}
      {related.length > 0 && (
        <section className="related-posts mt-12">
          <div className="relative mb-6 border-b border-gray-200 pb-2.5">
            <h4 className="text-[13.5px] font-semibold uppercase tracking-wider text-[#191919]">
              Related Posts
            </h4>
            <span className="absolute -bottom-[1px] left-0 h-[2px] w-24 bg-[#ef5360]" />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
            {related.slice(0, 6).map((rel) => (
              <article key={rel.id} className="group">
                <Link href={`/blog/${rel.slug}`} className="block">
                  <div className="relative aspect-[1.91/1] w-full overflow-hidden bg-gray-100">
                    <img
                      src={rel.coverImage}
                      alt={rel.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>

                  <h3 className="mt-3 line-clamp-2 text-[14px] font-semibold leading-snug text-[#191919] transition-colors group-hover:text-[#ef5360]">
                    {rel.title}
                  </h3>

                  <time
                    dateTime={rel.publishedAt}
                    className="mt-1.5 block text-[10.5px] uppercase tracking-wider text-gray-400"
                  >
                    {formatArticleDate(rel.publishedAt)}
                  </time>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 9. Comments Closed Notice */}
      <div className="mt-10 border-t border-gray-100 pt-6">
        <p className="text-xs italic text-gray-400">Comments are closed.</p>
      </div>

      {/* Optional Organizer Workspace Quick Action */}
      <OrganizerOnly>
        <div className="mt-10 rounded-2xl bg-gradient-to-r from-[#2B212B] to-[#402C3E] p-6 sm:p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-5 shadow-lg">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ef5360]/20 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#ff808c] mb-1.5">
              <Sparkles size={12} />
              <span>Organizer Studio</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold tracking-tight">
              Ready to Launch Your Next Event on TixFlow?
            </h3>
            <p className="mt-1 text-xs text-gray-300 max-w-md">
              Configure ticket tiers, interactive seat maps, and QR check-in
              lanes from your Organizer Workspace.
            </p>
          </div>
          <Link
            href="/organizer/events/create"
            className="shrink-0 rounded-full bg-[#ef5360] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#ec3746]"
          >
            Create Event
          </Link>
        </div>
      </OrganizerOnly>
    </>
  );
}
