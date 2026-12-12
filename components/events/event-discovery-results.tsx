"use client";

import { Calendar, RotateCcw } from "lucide-react";
import type { Event } from "@/lib/mock/events";
import { EventCard } from "./event-card";

interface EventDiscoveryResultsProps {
  pagedEvents: Event[];
  currentPage: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  onClearAllFilters: () => void;
}

export function EventDiscoveryResults({
  pagedEvents,
  currentPage,
  totalPages,
  onPageChange,
  onClearAllFilters,
}: EventDiscoveryResultsProps) {
  if (pagedEvents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-[#FFEFF0] text-[#ef5360]">
          <Calendar size={26} />
        </div>
        <h2 className="mt-4 text-base font-semibold text-[#2B212B]">
          No matching events found
        </h2>
        <p className="mt-1 max-w-sm text-xs font-normal text-gray-500">
          Try clearing one of your sidebar filters or searching with a broader keyword.
        </p>
        <button
          type="button"
          onClick={onClearAllFilters}
          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#ef5360] px-6 py-2.5 text-xs font-medium text-white shadow-sm hover:bg-[#ec3746]"
        >
          <RotateCcw size={13} />
          <span>Show All Events</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4 sm:gap-5">
        {pagedEvents.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>

      {/* Zipevent Rounded-Square Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-10 flex flex-wrap items-center justify-center gap-1.5"
        >
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => {
              onPageChange(Math.max(1, currentPage - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="h-9 rounded-md border border-gray-200 bg-white px-3.5 text-xs font-normal text-gray-600 transition-colors hover:border-[#ef5360] hover:text-[#ef5360] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Prev
          </button>

          {Array.from({ length: totalPages }, (_, index) => index + 1).map((num) => {
            const active = num === currentPage;
            return (
              <button
                key={num}
                type="button"
                onClick={() => {
                  onPageChange(num);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`h-9 min-w-9 rounded-md px-3 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#ef5360] text-white shadow-sm"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-[#ef5360] hover:text-[#ef5360]"
                }`}
              >
                {num}
              </button>
            );
          })}

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => {
              onPageChange(Math.min(totalPages, currentPage + 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="h-9 rounded-md border border-gray-200 bg-white px-3.5 text-xs font-normal text-gray-600 transition-colors hover:border-[#ef5360] hover:text-[#ef5360] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next
          </button>
        </nav>
      )}
    </>
  );
}
