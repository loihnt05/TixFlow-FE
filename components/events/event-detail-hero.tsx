"use client";

import Link from "next/link";
import type { RefObject } from "react";
import {
  Bookmark,
  Calendar,
  CalendarPlus,
  Check,
  ChevronDown,
  Clock3,
  Globe,
  MapPin,
  Share2,
  X,
} from "lucide-react";
import type { Event, resolveTicketingMode } from "@/lib/mock/events";
import {
  buildGoogleCalendarUrl,
  downloadEventIcs,
  ZipeventTicketIcon,
} from "./ticketing/format-utils";

interface EventDetailHeroProps {
  event: Event;
  mode: ReturnType<typeof resolveTicketingMode>;
  heroRef: RefObject<HTMLDivElement | null>;
  posterSrc: string;
  coverSrc: string;
  onPosterError: () => void;
  onOpenLightbox: () => void;
  formattedDateRange: string;
  categoryPills: string[];
  heroPrimaryLabel: string;
  onScrollToElement: (id: string) => void;
}

export function EventDetailHero({
  event,
  mode,
  heroRef,
  posterSrc,
  coverSrc,
  onPosterError,
  onOpenLightbox,
  formattedDateRange,
  categoryPills,
  heroPrimaryLabel,
  onScrollToElement,
}: EventDetailHeroProps) {
  return (
    <div
      id="event-cover"
      ref={heroRef}
      className="relative overflow-hidden bg-[#18181B] text-white"
    >
      {/* Full-bleed Vivid Blurred Cover Backdrop matching Zipevent */}
      <div
        className="absolute inset-0 scale-[1.03] bg-cover bg-center opacity-85 blur-[4px]"
        style={{ backgroundImage: `url("${coverSrc}")` }}
      />
      <div className="absolute inset-0 bg-black/45" />

      <div className="container relative z-10 py-6 sm:py-9">
        <div className="grid gap-5 md:grid-cols-12 md:items-stretch lg:gap-7">
          {/* Left Column (col-md-4): Portrait 4:5 Event Poster */}
          <div className="md:col-span-4">
            <button
              type="button"
              onClick={onOpenLightbox}
              aria-label={`View full poster for ${event.title}`}
              className="group relative mx-auto block aspect-[4/5] w-full max-w-[330px] overflow-hidden rounded-[4px] bg-zinc-900 shadow-[0_14px_34px_rgba(0,0,0,0.48)] md:max-w-none"
            >
              <img
                src={posterSrc}
                alt={event.title}
                referrerPolicy="no-referrer"
                onError={onPosterError}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </button>
          </div>

          {/* Right Column (col-md-8): Authentic Zipevent Neutral Smoked Frosted Glass Card */}
          <div className="flex flex-col justify-between rounded-[6px] bg-white/18 p-6 shadow-xl backdrop-blur-md sm:p-8 md:col-span-8 lg:px-9 lg:py-8">
            <div>
              <h1 className="text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl lg:text-[26px]">
                {event.title}
              </h1>

              {mode !== "showcase" && (
                <div className="mt-4 space-y-2.5 text-[13.5px] font-normal text-white sm:text-[15px]">
                  <div className="flex items-center gap-3">
                    <Calendar size={16} className="shrink-0 text-white" />
                    <span>{formattedDateRange}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock3 size={16} className="shrink-0 text-white" />
                    <span>
                      {event.startTime} - {event.endTime} (UTC+7)
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-white" />
                    <span>
                      {event.venue.isOnline ? "Online Event" : event.venue.name}
                    </span>
                  </div>
                </div>
              )}

              {/* Category Pill Tags (All topic badges shown like Zipevent) */}
              {categoryPills.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {categoryPills.slice(0, 6).map((tag) => (
                    <Link
                      key={tag}
                      href={`/events?category=${event.category}`}
                      className="rounded-[4px] bg-white/25 px-3 py-1 text-xs font-medium text-white backdrop-blur-2xs transition-colors hover:bg-white/35"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom CTA Row inside Frosted Card */}
            {mode !== "showcase" && (
              <div className="mt-8 flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => onScrollToElement("panel-register")}
                  className="inline-flex h-[42px] min-w-[200px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--ev-primary)] px-7 text-sm font-semibold text-[var(--ev-btn-text)] shadow-md transition-all hover:opacity-92 active:scale-[0.99] sm:flex-initial sm:min-w-[295px]"
                >
                  <ZipeventTicketIcon />
                  <span>{heroPrimaryLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onScrollToElement("panel-event-info")}
                  className="inline-flex h-[42px] items-center justify-center gap-1.5 rounded-full border-[1.5px] border-white bg-transparent px-5 text-sm font-medium text-white transition-colors hover:bg-white/15"
                >
                  <span>View Details</span>
                  <ChevronDown size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface EventDetailSubnavProps {
  event: Event;
  scrolledPastHero: boolean;
  subNavTab: "info" | "resale";
  onSubNavTabChange: (tab: "info" | "resale") => void;
  calendarMenuOpen: boolean;
  onToggleCalendarMenu: () => void;
  onCloseCalendarMenu: () => void;
  favorite: boolean;
  onToggleFavorite: () => void;
  copied: boolean;
  onShareEvent: () => void;
}

export function EventDetailSubnav({
  event,
  scrolledPastHero,
  subNavTab,
  onSubNavTabChange,
  calendarMenuOpen,
  onToggleCalendarMenu,
  onCloseCalendarMenu,
  favorite,
  onToggleFavorite,
  copied,
  onShareEvent,
}: EventDetailSubnavProps) {
  return (
    <div className="sticky top-[65px] z-30 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
      {/* Slim Black Event Title Strip on Scroll */}
      {scrolledPastHero && (
        <div className="bg-[#000000] py-1.5 text-white">
          <div className="container flex items-center justify-between gap-4 text-xs">
            <span className="truncate font-bold">{event.title}</span>
            <span className="hidden shrink-0 items-center gap-1 text-[11px] text-white/80 sm:inline-flex">
              <Globe size={12} />
              <span>English</span>
            </span>
          </div>
        </div>
      )}

      {/* Sub-Navbar: Left (Info | Ticket Resale) & Right (Calendar | Bookmark | Share) */}
      <div className="border-b border-gray-200/80 bg-white">
        <div className="container flex h-12 items-center justify-between">
          <div className="flex items-center gap-6 text-xs font-semibold sm:text-[13.5px]">
            <button
              type="button"
              onClick={() => onSubNavTabChange("info")}
              className={`py-3 transition-colors ${
                subNavTab === "info"
                  ? "text-[var(--ev-primary)]"
                  : "text-gray-600 hover:text-[var(--ev-primary)]"
              }`}
            >
              Info
            </button>

            {event.resaleEnabled && (
              <button
                type="button"
                onClick={() => onSubNavTabChange("resale")}
                className={`py-3 transition-colors ${
                  subNavTab === "resale"
                    ? "text-[var(--ev-primary)]"
                    : "text-gray-600 hover:text-[var(--ev-primary)]"
                }`}
              >
                Ticket Resale
              </button>
            )}
          </div>

          {/* Right Action Icons: Calendar, Save/Bookmark, Share */}
          <div className="relative flex items-center gap-1.5 sm:gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={onToggleCalendarMenu}
                aria-label="Add event to calendar"
                title="Add to Calendar"
                className="grid h-8 w-8 place-items-center rounded-full text-[var(--ev-primary)] transition-colors hover:bg-gray-100"
              >
                <CalendarPlus size={17} strokeWidth={2} />
              </button>

              {calendarMenuOpen && (
                <div className="absolute right-0 top-10 z-40 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white py-1.5 text-xs shadow-lg">
                  <a
                    href={buildGoogleCalendarUrl(event)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={onCloseCalendarMenu}
                    className="flex items-center gap-2 px-3.5 py-2 font-medium text-[#2B212B] hover:bg-gray-50"
                  >
                    <Calendar size={14} className="text-[var(--ev-primary)]" />
                    <span>Google Calendar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      downloadEventIcs(event);
                      onCloseCalendarMenu();
                    }}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-left font-medium text-[#2B212B] hover:bg-gray-50"
                  >
                    <CalendarPlus size={14} className="text-[var(--ev-primary)]" />
                    <span>Apple / Outlook (.ics)</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleFavorite}
              aria-pressed={favorite}
              aria-label={favorite ? "Remove bookmark" : "Bookmark event"}
              title={favorite ? "Saved" : "Save event"}
              className="grid h-8 w-8 place-items-center rounded-full text-[var(--ev-primary)] transition-colors hover:bg-gray-100"
            >
              <Bookmark
                size={17}
                strokeWidth={2}
                fill={favorite ? "currentColor" : "none"}
              />
            </button>

            <button
              type="button"
              onClick={onShareEvent}
              aria-label="Share event link"
              title="Copy event link"
              className="inline-flex h-8 items-center gap-1 rounded-full px-1.5 text-[var(--ev-primary)] transition-colors hover:bg-gray-100"
            >
              {copied ? <Check size={16} /> : <Share2 size={17} strokeWidth={2} />}
              {copied && <span className="text-[11px] font-bold">Copied!</span>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EventPosterLightbox({
  open,
  posterSrc,
  title,
  onClose,
}: {
  open: boolean;
  posterSrc: string;
  title: string;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close poster preview"
        className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
      >
        <X size={20} />
      </button>
      <img
        src={posterSrc}
        alt={title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88vh] max-w-full rounded-xl object-contain shadow-2xl"
      />
    </div>
  );
}
