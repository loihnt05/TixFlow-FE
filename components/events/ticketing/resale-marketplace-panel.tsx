"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BadgeCheck, Lock, ShieldCheck, Sparkles, Ticket } from "lucide-react";
import type { Event, ResaleListing } from "@/lib/mock/events";
import {
  ResaleFilterBar,
  ResaleListingCard,
  type ResaleSortBy,
} from "./resale-marketplace-parts";

export function ResaleMarketplacePanel({ event }: { event: Event }) {
  const [dateFilter, setDateFilter] = useState("all");
  const [roundFilter, setRoundFilter] = useState("all");
  const [zoneFilter, setZoneFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState<ResaleSortBy>("latest");
  const [sellerInfoOpen, setSellerInfoOpen] = useState(false);

  const listings: ResaleListing[] = useMemo(() => {
    if (event.resaleListings && event.resaleListings.length > 0) {
      return event.resaleListings;
    }
    const baseTicket = event.ticketTypes[0];
    const currency = event.currency ?? baseTicket?.currency ?? "VND";
    return [
      {
        id: `${event.id}-resale-1`,
        roundId: event.rounds?.[0]?.id ?? "main",
        dateLabel: event.dateRangeLabel ?? "Upcoming Show",
        roundLabel: `${event.startTime} - ${event.endTime}`,
        zoneId: event.zones?.[0]?.id ?? "A1",
        ticketTypeName: baseTicket?.name ?? "VIP Seated",
        seatLabel: "A-08",
        originalPrice: baseTicket?.price ?? 500000,
        resalePrice: baseTicket?.price ?? 500000,
        currency,
        sellerCode: "Verified Fan #5021",
        verified: true,
        listedAt: "3 hours ago",
      },
    ];
  }, [event]);

  const uniqueDates = Array.from(new Set(listings.map((l) => l.dateLabel)));
  const uniqueRounds = Array.from(new Set(listings.map((l) => l.roundLabel)));
  const uniqueZones = Array.from(new Set(listings.map((l) => l.zoneId)));
  const uniqueTypes = Array.from(new Set(listings.map((l) => l.ticketTypeName)));

  const filtered = useMemo(() => {
    const result = listings.filter((item) => {
      if (dateFilter !== "all" && item.dateLabel !== dateFilter) return false;
      if (roundFilter !== "all" && item.roundLabel !== roundFilter) return false;
      if (zoneFilter !== "all" && item.zoneId !== zoneFilter) return false;
      if (typeFilter !== "all" && item.ticketTypeName !== typeFilter) return false;
      return true;
    });
    if (sortBy === "price_asc") {
      result.sort((a, b) => a.resalePrice - b.resalePrice);
    } else if (sortBy === "price_desc") {
      result.sort((a, b) => b.resalePrice - a.resalePrice);
    }
    return result;
  }, [listings, dateFilter, roundFilter, zoneFilter, typeFilter, sortBy]);

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      {/* Left Promo Sidebar Card (matches Zipevent Marketplace Seller Profile Promo) */}
      <aside className="rounded-2xl border border-gray-200/80 bg-gradient-to-b from-[#F5F3FF] via-white to-[#FFFBEB] p-6 text-center shadow-xs">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-3xl bg-white shadow-md">
          <div className="relative">
            <Ticket size={46} className="rotate-[-12deg] text-[#8B5CF6]" />
            <Sparkles
              size={20}
              className="absolute -right-2 -top-2 text-[var(--ev-primary)]"
            />
          </div>
        </div>

        <h3 className="mt-5 text-base font-extrabold text-[#2B212B]">
          Official P2P Ticket Resale
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-gray-600">
          100% verified ticket ownership. When purchased, the seller&apos;s old QR code is
          voided immediately and a brand-new official QR e-Ticket is issued to your
          account.
        </p>

        <div className="mt-5 space-y-2 rounded-xl bg-white/90 p-3.5 text-left text-[11.5px] text-gray-600 shadow-2xs">
          <div className="flex items-center gap-2">
            <ShieldCheck size={15} className="shrink-0 text-emerald-500" />
            <span>Price-capped fair fan-to-fan resale</span>
          </div>
          <div className="flex items-center gap-2">
            <BadgeCheck size={15} className="shrink-0 text-emerald-500" />
            <span>Automatic QR re-issuance by TixFlow</span>
          </div>
          <div className="flex items-center gap-2">
            <Lock size={15} className="shrink-0 text-emerald-500" />
            <span>Escrow-protected payout after check-in</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSellerInfoOpen((v) => !v)}
          className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-full bg-[var(--ev-primary)] px-4 text-xs font-bold text-[var(--ev-btn-text)] shadow-xs transition-opacity hover:opacity-90"
        >
          Sell My Ticket on Marketplace
        </button>

        {sellerInfoOpen && (
          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-800">
            To list an existing ticket for resale, open{" "}
            <Link href="/account/tickets" className="font-bold underline">
              My Tickets
            </Link>{" "}
            and select <strong>List on P2P Resale</strong>.
          </p>
        )}
      </aside>

      {/* Right Main TICKET RESALE Card */}
      <section className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="text-lg font-extrabold tracking-tight text-[#2B212B] sm:text-xl">
          TICKET RESALE
        </h2>

        {/* Filter & Sort Controls matching police-marketplace.png */}
        <ResaleFilterBar
          dateFilter={dateFilter}
          onDateFilterChange={setDateFilter}
          uniqueDates={uniqueDates}
          roundFilter={roundFilter}
          onRoundFilterChange={setRoundFilter}
          uniqueRounds={uniqueRounds}
          zoneFilter={zoneFilter}
          onZoneFilterChange={setZoneFilter}
          uniqueZones={uniqueZones}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          uniqueTypes={uniqueTypes}
          sortBy={sortBy}
          onSortByChange={setSortBy}
        />

        {/* Listings Table / Cards */}
        <div className="mt-6 space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 py-12 text-center text-sm text-gray-500">
              No verified resale tickets match your current filters.
            </div>
          ) : (
            filtered.map((item) => (
              <ResaleListingCard key={item.id} event={event} item={item} />
            ))
          )}
        </div>
      </section>
    </div>
  );
}
