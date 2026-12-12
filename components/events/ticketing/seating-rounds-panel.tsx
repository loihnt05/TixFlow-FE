"use client";

import { useMemo } from "react";
import { ArrowRight, BadgeCheck, Lock, Shield } from "lucide-react";
import type { Event, EventRound, EventZone, TicketType } from "@/lib/mock/events";
import { SeatingArenaMap, type SelectedZoneSeat } from "./seating-arena-map";
import {
  formatShortDate,
  SeatingRoundSelector,
  TimeslotTicketsStep,
} from "./seating-round-selector";

export type { SelectedZoneSeat };
export { SeatingOrderSummaryCard } from "./seating-order-summary";

interface SeatingRoundsPanelProps {
  event: Event;
  step: "round" | "seats";
  onStepChange: (next: "round" | "seats") => void;
  selectedRound: EventRound;
  onSelectRound: (round: EventRound) => void;
  activeZoneId: string;
  onSelectZone: (zoneId: string) => void;
  selectedSeats: SelectedZoneSeat[];
  onToggleSeat: (seat: SelectedZoneSeat, maxPerOrder: number) => void;
  quantities?: Record<string, number>;
  onChangeQuantity?: (ticket: TicketType, nextQty: number) => void;
  onOpenMarketplace?: () => void;
  checkoutHref: string;
}

export function buildEffectiveRounds(event: Event): EventRound[] {
  if (event.rounds && event.rounds.length > 0) return event.rounds;
  const fallbackDate = event.startDate.slice(0, 10);
  return [
    {
      id: `${event.id}-default-round`,
      date: fallbackDate,
      startTime: event.startTime,
      endTime: event.endTime,
      title: event.title,
    },
  ];
}

export function buildEffectiveZones(event: Event): EventZone[] {
  if (event.zones && event.zones.length > 0) return event.zones;

  // Build zones dynamically from ReservedSeating or ticketTypes for backend/custom events
  const currency = event.currency ?? event.ticketTypes[0]?.currency ?? "VND";
  const palette = ["#F5C400", "#ef5360", "#60A5FA", "#34D399"];
  return event.ticketTypes.map((t, index) => ({
    id: `Z${index + 1}`,
    name: t.name,
    tierLabel: t.name,
    price: t.price,
    currency: t.currency || currency,
    color: palette[index % palette.length],
    ticketTypeId: t.id,
    rows: ["A", "B", "C", "D"],
    seatsPerRow: 8,
    soldSeats: ["A-3", "B-5"],
    heldSeats: ["A-4"],
    benefits: t.benefits,
  }));
}

export function SeatingRoundsLeftPanel({
  event,
  step,
  onStepChange,
  selectedRound,
  onSelectRound,
  activeZoneId,
  onSelectZone,
  selectedSeats,
  onToggleSeat,
  quantities = {},
  onChangeQuantity,
  onOpenMarketplace,
}: Omit<SeatingRoundsPanelProps, "checkoutHref">) {
  const rounds = useMemo(() => buildEffectiveRounds(event), [event]);
  const zones = useMemo(() => buildEffectiveZones(event), [event]);
  const isTimeslotTicketsMode = event.roundBookingType === "tickets";
  const currency = event.currency ?? event.ticketTypes[0]?.currency ?? "VND";

  return (
    <div id="panel-register" className="scroll-mt-32 space-y-5">
      {step === "round" ? (
        /* STEP 1: Authentic Zipevent Select Date + Select Round Card */
        <SeatingRoundSelector
          rounds={rounds}
          selectedRound={selectedRound}
          onSelectRound={onSelectRound}
        />
      ) : isTimeslotTicketsMode ? (
        /* STEP 2B: Cinema / Exhibition Screening Time-Slot Ticket Stepper */
        <TimeslotTicketsStep
          event={event}
          selectedRound={selectedRound}
          currency={currency}
          quantities={quantities}
          onStepChange={onStepChange}
          onChangeQuantity={onChangeQuantity}
        />
      ) : (
        /* STEP 2A: Interactive Zone Arena Floorplan & Seat Selection */
        <SeatingArenaMap
          event={event}
          selectedRound={selectedRound}
          formattedRoundDate={formatShortDate(selectedRound.date)}
          zones={zones}
          activeZoneId={activeZoneId}
          selectedSeats={selectedSeats}
          onStepChange={onStepChange}
          onSelectZone={onSelectZone}
          onToggleSeat={onToggleSeat}
        />
      )}

      {/* Official P2P Ticket Resale Banner Card (#event-marketplace-panel) */}
      {event.resaleEnabled && (
        <section
          id="event-marketplace-panel"
          className="rounded-xl border border-gray-200/80 bg-white px-6 py-7 text-center shadow-xs sm:px-10"
        >
          <div className="flex items-center justify-center gap-3 text-[var(--ev-primary)]">
            <Shield size={22} strokeWidth={2} />
            <BadgeCheck size={22} strokeWidth={2} />
            <Lock size={22} strokeWidth={2} />
          </div>

          <h3 className="mt-3 text-lg font-extrabold text-[#2B212B] sm:text-xl">
            Looking for more tickets?
          </h3>
          <p className="mx-auto mt-1.5 max-w-xl text-xs text-gray-600 sm:text-[13.5px]">
            Explore our Official P2P Marketplace. Secure, convenient, and 100% verified
            ticket transfers guaranteed.
          </p>

          <button
            type="button"
            onClick={onOpenMarketplace}
            className="mt-5 inline-flex h-11 min-w-[230px] items-center justify-center gap-2 rounded-full bg-[var(--ev-primary)] px-7 text-sm font-bold text-[var(--ev-btn-text)] shadow-xs transition-opacity hover:opacity-90"
          >
            <span>Go to Marketplace</span>
            <ArrowRight size={16} />
          </button>
        </section>
      )}
    </div>
  );
}
