"use client";

import Link from "next/link";
import { BadgeCheck, Calendar, Clock, MapPin } from "lucide-react";
import type { Event, ResaleListing } from "@/lib/mock/events";
import { formatTicketMoney } from "./format-utils";

export type ResaleSortBy = "latest" | "price_asc" | "price_desc";

interface ResaleFilterBarProps {
  dateFilter: string;
  onDateFilterChange: (value: string) => void;
  uniqueDates: string[];
  roundFilter: string;
  onRoundFilterChange: (value: string) => void;
  uniqueRounds: string[];
  zoneFilter: string;
  onZoneFilterChange: (value: string) => void;
  uniqueZones: string[];
  typeFilter: string;
  onTypeFilterChange: (value: string) => void;
  uniqueTypes: string[];
  sortBy: ResaleSortBy;
  onSortByChange: (value: ResaleSortBy) => void;
}

export function ResaleFilterBar({
  dateFilter,
  onDateFilterChange,
  uniqueDates,
  roundFilter,
  onRoundFilterChange,
  uniqueRounds,
  zoneFilter,
  onZoneFilterChange,
  uniqueZones,
  typeFilter,
  onTypeFilterChange,
  uniqueTypes,
  sortBy,
  onSortByChange,
}: ResaleFilterBarProps) {
  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-gray-600">Date</span>
        <div className="relative flex h-10 items-center rounded-lg border border-gray-200 bg-white px-3">
          <select
            value={dateFilter}
            onChange={(e) => onDateFilterChange(e.target.value)}
            className="w-full appearance-none bg-transparent pr-5 text-xs font-medium text-[#2B212B] outline-none"
          >
            <option value="all">All Date</option>
            {uniqueDates.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <Calendar
            size={14}
            className="pointer-events-none shrink-0 text-[var(--ev-primary)]"
          />
        </div>
      </label>

      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-gray-600">Round</span>
        <div className="relative flex h-10 items-center rounded-lg border border-gray-200 bg-white px-3">
          <select
            value={roundFilter}
            onChange={(e) => onRoundFilterChange(e.target.value)}
            className="w-full appearance-none bg-transparent pr-5 text-xs font-medium text-[#2B212B] outline-none"
          >
            <option value="all">All Round</option>
            {uniqueRounds.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <Clock
            size={14}
            className="pointer-events-none shrink-0 text-[var(--ev-primary)]"
          />
        </div>
      </label>

      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-gray-600">Zone</span>
        <div className="relative flex h-10 items-center rounded-lg border border-gray-200 bg-white px-3">
          <select
            value={zoneFilter}
            onChange={(e) => onZoneFilterChange(e.target.value)}
            className="w-full appearance-none bg-transparent pr-5 text-xs font-medium text-[#2B212B] outline-none"
          >
            <option value="all">All Zone</option>
            {uniqueZones.map((z) => (
              <option key={z} value={z}>
                Zone {z}
              </option>
            ))}
          </select>
          <MapPin
            size={14}
            className="pointer-events-none shrink-0 text-[var(--ev-primary)]"
          />
        </div>
      </label>

      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-gray-600">Sort by</span>
        <div className="relative flex h-10 items-center rounded-lg border border-gray-200 bg-white px-3">
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as ResaleSortBy)}
            className="w-full bg-transparent text-xs font-medium text-[#2B212B] outline-none"
          >
            <option value="latest">Latest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </label>

      <label className="block sm:col-span-2 lg:col-span-2">
        <span className="mb-1 block text-xs font-semibold text-gray-600">Ticket type</span>
        <div className="relative flex h-10 items-center rounded-lg border border-gray-200 bg-white px-3">
          <select
            value={typeFilter}
            onChange={(e) => onTypeFilterChange(e.target.value)}
            className="w-full bg-transparent text-xs font-medium text-[#2B212B] outline-none"
          >
            <option value="all">All Ticket Type</option>
            {uniqueTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </label>
    </div>
  );
}

export function ResaleListingCard({ event, item }: { event: Event; item: ResaleListing }) {
  const matchingTicket =
    event.ticketTypes.find((t) =>
      t.name.toLowerCase().includes(item.zoneId.charAt(0).toLowerCase()),
    ) ?? event.ticketTypes[0];
  const buyHref = `/checkout?event=${encodeURIComponent(
    event.slug,
  )}&ticket=${encodeURIComponent(
    matchingTicket?.id ?? "resale",
  )}&quantity=1&zone=${encodeURIComponent(item.zoneId)}&seatLabels=${encodeURIComponent(
    item.seatLabel,
  )}&round=${encodeURIComponent(`${item.dateLabel} · ${item.roundLabel}`)}`;

  return (
    <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 p-4 transition-all hover:border-[var(--ev-primary)] sm:flex-row sm:items-center">
      <div className="flex items-start gap-3.5">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#111111] text-xs font-extrabold text-[var(--ev-primary)]">
          {item.zoneId}
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-[#2B212B]">
              Zone {item.zoneId} · Seat {item.seatLabel}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700">
              <BadgeCheck size={12} />
              Verified QR
            </span>
          </div>
          <div className="mt-1 text-xs text-gray-500">
            {item.ticketTypeName} · {item.dateLabel} ({item.roundLabel})
          </div>
          <div className="mt-0.5 text-[11px] text-gray-400">
            Listed by {item.sellerCode} · {item.listedAt}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-3 sm:border-0 sm:pt-0">
        <div className="text-left sm:text-right">
          <div className="text-base font-extrabold text-[#2B212B]">
            {formatTicketMoney(item.resalePrice, item.currency)}
          </div>
          {item.resalePrice < item.originalPrice && (
            <div className="text-[11px] text-emerald-600">
              Face value: {formatTicketMoney(item.originalPrice, item.currency)}
            </div>
          )}
        </div>

        <Link
          href={buyHref}
          className="inline-flex h-9 items-center justify-center rounded-full bg-[var(--ev-primary)] px-5 text-xs font-bold text-[var(--ev-btn-text)] shadow-xs transition-opacity hover:opacity-90"
        >
          Buy Ticket
        </Link>
      </div>
    </div>
  );
}
