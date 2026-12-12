"use client";

import Link from "next/link";
import {
  BarChart3,
  Mail,
  Megaphone,
  QrCode,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import type { Article } from "@/lib/mock/articles";

interface ArticleFloatingShareRailProps {
  encodedUrl: string;
  encodedTitle: string;
}

export function ArticleFloatingShareRail({
  encodedUrl,
  encodedTitle,
}: ArticleFloatingShareRailProps) {
  return (
    <aside
      aria-label="Share article"
      className="hidden xl:flex flex-col items-center gap-2 absolute -left-20 top-0 h-full"
    >
      <div className="sticky top-28 flex flex-col items-center gap-2">
        <span className="mb-1 text-[10px] font-bold uppercase tracking-widest text-gray-400">
          Share
        </span>
        <a
          href={`https://www.facebook.com/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Facebook"
          className="grid h-9 w-9 place-items-center rounded-full border border-gray-200 bg-white text-xs font-bold text-[#3b5998] shadow-2xs transition-transform hover:scale-105"
        >
          f
        </a>
        <a
          href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on X"
          className="grid h-9 w-9 place-items-center rounded-full border border-gray-200 bg-white text-xs font-bold text-[#1da1f2] shadow-2xs transition-transform hover:scale-105"
        >
          𝕏
        </a>
        <a
          href={`https://social-plugins.line.me/lineit/share?url=${encodedUrl}&text=${encodedTitle}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on LINE"
          className="grid h-9 w-9 place-items-center rounded-full border border-gray-200 bg-white text-[9px] font-extrabold text-[#06c755] shadow-2xs transition-transform hover:scale-105"
        >
          LINE
        </a>
        <a
          href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on LinkedIn"
          className="grid h-9 w-9 place-items-center rounded-full border border-gray-200 bg-white text-xs font-bold text-[#0077b5] shadow-2xs transition-transform hover:scale-105"
        >
          in
        </a>
        <a
          href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
          aria-label="Share via Email"
          className="grid h-9 w-9 place-items-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-2xs transition-transform hover:scale-105"
        >
          <Mail size={13} />
        </a>
      </div>
    </aside>
  );
}

const EVENT_SOLUTIONS = [
  { icon: Ticket, label: "Online Ticketing" },
  { icon: QrCode, label: "QR & Kiosk Check-In" },
  { icon: Users, label: "Visitor Registration" },
  { icon: BarChart3, label: "Real-Time Analytics" },
  { icon: Megaphone, label: "Event PR & Media" },
  { icon: ShieldCheck, label: "Ticket Protection" },
];

export function ArticleDetailBody({ article }: { article: Article }) {
  return (
    <div className="entry-content space-y-6 text-[15.5px] sm:text-base leading-[1.85] text-[#222222]">
      {article.body.map((block, idx) => {
        switch (block.type) {
          case "p":
            return (
              <p
                key={idx}
                className={
                  block.align === "center" ? "text-center font-medium text-[#191919]" : ""
                }
              >
                {block.highlightLead && (
                  <>
                    <strong className="font-bold text-[#9b51e0]">
                      {block.highlightLead}
                    </strong>{" "}
                  </>
                )}
                {block.text}
              </p>
            );

          case "cta_button":
            return (
              <div key={idx} className="my-7 space-y-5 text-center">
                <p className="font-bold tracking-widest text-gray-700 select-none">
                  .・。.・゜✭・.・✫・゜・。.
                </p>
                <div>
                  <Link
                    href={block.href}
                    className="inline-block rounded-full bg-[#9b51e0] px-7 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#843bc7] hover:shadow-md"
                  >
                    {block.label}
                  </Link>
                </div>
                <p className="text-gray-700 select-none">│</p>
              </div>
            );

          case "event_spot":
            return (
              <section key={idx} className="pt-2">
                <h2 className="text-center text-xl sm:text-2xl font-bold tracking-tight text-[#191919]">
                  {block.number}. {block.title}
                </h2>

                <p className="mt-3 text-center text-[14.5px] leading-relaxed text-[#222222]">
                  <strong className="font-bold">Open:</strong> {block.open}
                  <br />
                  <strong className="font-bold">Location:</strong> {block.location}
                  <br />
                  <strong className="font-bold">More info:</strong>{" "}
                  <Link
                    href={block.moreInfoUrl}
                    className="font-medium text-[#ef5360] underline transition-colors hover:text-[#c82333]"
                  >
                    {block.moreInfoLabel}
                  </Link>
                </p>

                <p className="mt-4 text-[15.5px] sm:text-base leading-[1.85] text-[#222222]">
                  {block.description}
                </p>

                {block.image && (
                  <figure className="my-6 mx-auto max-w-[640px] overflow-hidden bg-gray-100">
                    <img
                      src={block.image}
                      alt={`${block.number}. ${block.title}`}
                      loading="lazy"
                      className="h-auto w-full object-cover"
                    />
                  </figure>
                )}

                {block.separatorStyle === "line" ? (
                  <div className="my-7 space-y-4">
                    <hr className="border-t-2 border-[#191919]" />
                    <p className="text-center text-[#191919] select-none">│</p>
                  </div>
                ) : (
                  <div
                    aria-hidden="true"
                    className="my-7 pl-[1.5em] text-center font-serif text-2xl tracking-[1.5em] text-gray-700 select-none"
                  >
                    ···
                  </div>
                )}
              </section>
            );

          case "h2":
            return (
              <h2
                key={idx}
                className={`pt-4 text-xl sm:text-2xl font-bold tracking-tight text-[#191919] ${
                  block.align === "center" ? "text-center" : ""
                }`}
              >
                {block.text}
              </h2>
            );

          case "list":
            return (
              <ul
                key={idx}
                className="my-4 list-disc space-y-2 pl-6 marker:text-[#ef5360]"
              >
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="pl-1">
                    {item}
                  </li>
                ))}
              </ul>
            );

          case "quote":
            return (
              <blockquote
                key={idx}
                className="my-6 rounded-r-xl border-l-4 border-[#ef5360] bg-[#FFF9F9] p-5 italic text-gray-800"
              >
                <p className="text-base font-medium sm:text-lg">
                  &ldquo;{block.text}&rdquo;
                </p>
                {block.cite && (
                  <cite className="mt-2 block text-xs font-bold uppercase tracking-wider text-[#ef5360] not-italic">
                    — {block.cite}
                  </cite>
                )}
              </blockquote>
            );

          case "image":
            return (
              <figure key={idx} className="my-7 overflow-hidden bg-gray-100">
                <img
                  src={block.src}
                  alt={block.caption || ""}
                  loading="lazy"
                  className="w-full object-cover"
                />
                {block.caption && (
                  <figcaption className="p-3 text-center text-xs text-gray-500">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );

          default:
            return null;
        }
      })}

      {/* 5. Zipevent End-of-Post Full-Service Event Solutions Callout */}
      <div className="pt-4">
        <hr className="border-t-2 border-[#191919]" />
        <p className="my-4 text-center text-[#191919] select-none">│</p>

        <h3 className="text-center text-lg sm:text-xl font-bold leading-snug text-[#191919]">
          ✦ 6 Full-Service Event Solutions for Organizers ✦
          <br />
          We understand everything about{" "}
          <em className="font-extrabold text-[#8c1d97] not-italic">Events</em> — Let us
          help you!
        </h3>

        {/* Visual 6-Service Banner matching Zipevent's tagline banner */}
        <div className="my-6 overflow-hidden rounded-2xl bg-gradient-to-r from-[#2B193D] via-[#4A1E4E] to-[#ef5360] p-6 sm:p-7 text-white shadow-md">
          <div className="text-center">
            <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white">
              TixFlow Event Tech Ecosystem
            </span>
            <p className="mt-1.5 text-sm sm:text-base font-semibold text-white/95">
              End-to-End Ticketing, Smart Registration &amp; Live Event Marketing
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {EVENT_SOLUTIONS.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.label}
                  className="flex items-center gap-2.5 rounded-xl bg-white/12 px-3.5 py-2.5 backdrop-blur-xs"
                >
                  <Icon size={16} className="shrink-0 text-[#ffb8c0]" />
                  <span className="text-xs font-semibold text-white">
                    {service.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-center text-sm leading-relaxed text-[#222222]">
          <strong>
            Interested in{" "}
            <Link
              href="/events"
              className="text-[#ef5360] underline hover:text-[#c82333]"
            >
              Full-Service Event Solutions
            </Link>
            ? Contact us!
          </strong>
          <br />
          <strong>E-mail:</strong> sales@tixflow.app / <strong>Call:</strong> 02 038
          5150 / <strong>Inbox FB:</strong> TixFlow
          <br />
          <strong>Website:</strong>{" "}
          <Link
            href="/events"
            className="text-[#ef5360] underline hover:text-[#c82333]"
          >
            https://www.tixflow.app
          </Link>
        </p>

        <div
          aria-hidden="true"
          className="my-7 pl-[1.5em] text-center font-serif text-2xl tracking-[1.5em] text-gray-700 select-none"
        >
          ···
        </div>

        {/* Follow us social links list */}
        <div>
          <p className="text-[15px] leading-relaxed text-[#222222]">
            <strong className="font-bold">
              Follow us for more interesting content!
            </strong>
            <br />
            Stay updated with the latest concerts, art exhibitions, and weekend guides
            on TixFlow across our official social channels below:
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-6 text-sm text-[#222222] marker:text-[#ef5360]">
            <li>
              Line: @TixFlow —{" "}
              <a
                href="https://line.me"
                target="_blank"
                rel="noreferrer noopener"
                className="font-medium text-[#ef5360] underline"
              >
                @TixFlow
              </a>
            </li>
            <li>
              Website:{" "}
              <Link href="/" className="font-medium text-[#ef5360] underline">
                www.tixflow.app
              </Link>
            </li>
            <li>
              Instagram:{" "}
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer noopener"
                className="font-medium text-[#ef5360] underline"
              >
                @TixFlow
              </a>
            </li>
            <li>
              Facebook:{" "}
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer noopener"
                className="font-medium text-[#ef5360] underline"
              >
                @TixFlow
              </a>
            </li>
            <li>
              Twitter / X:{" "}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer noopener"
                className="font-medium text-[#ef5360] underline"
              >
                @TixFlowApp
              </a>
            </li>
            <li>
              TikTok:{" "}
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noreferrer noopener"
                className="font-medium text-[#ef5360] underline"
              >
                @TixFlowApp
              </a>
            </li>
            <li>
              YouTube:{" "}
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer noopener"
                className="font-medium text-[#ef5360] underline"
              >
                TixFlow Official
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
