"use client";

import Link from "next/link";
import type {
  Event,
  EventRound,
  PromoCodeRule,
  resolveTicketingMode,
} from "@/lib/mock/events";
import { EventCard } from "./event-card";
import { formatTicketMoney } from "./ticketing/format-utils";
import { FreeRegistrationSummaryCard } from "./ticketing/free-registration-panel";
import { TieredOrderSummaryCard } from "./ticketing/tiered-tickets-panel";
import {
  SeatingOrderSummaryCard,
  type SelectedZoneSeat,
} from "./ticketing/seating-rounds-panel";

interface EventDetailBookingSidebarProps {
  event: Event;
  mode: ReturnType<typeof resolveTicketingMode>;
  quantities: Record<string, number>;
  selectedAddons: Record<string, string[]>;
  appliedPromo: PromoCodeRule | null;
  checkoutHref: string;
  totalTickets: number;
  subtotal: number;
  discountAmount: number;
  netAfterPromo: number;
  seatingStep: "round" | "seats";
  onSeatingStepChange: (next: "round" | "seats") => void;
  selectedRound: EventRound;
  selectedZoneSeats: SelectedZoneSeat[];
  onRemoveZoneSeat: (key: string) => void;
}

export function EventDetailBookingSidebar({
  event,
  mode,
  quantities,
  selectedAddons,
  appliedPromo,
  checkoutHref,
  totalTickets,
  subtotal,
  discountAmount,
  netAfterPromo,
  seatingStep,
  onSeatingStepChange,
  selectedRound,
  selectedZoneSeats,
  onRemoveZoneSeat,
}: EventDetailBookingSidebarProps) {
  return (
    <aside className="h-fit lg:sticky lg:top-32">
      {mode === "registration" && (
        <FreeRegistrationSummaryCard
          event={event}
          quantities={quantities}
          selectedAddons={selectedAddons}
          appliedPromo={appliedPromo}
          checkoutHref={checkoutHref}
          totalTickets={totalTickets}
        />
      )}

      {mode === "tiered" && (
        <TieredOrderSummaryCard
          event={event}
          quantities={quantities}
          appliedPromo={appliedPromo}
          checkoutHref={checkoutHref}
          totalTickets={totalTickets}
          subtotal={subtotal}
          discountAmount={discountAmount}
          grandTotal={netAfterPromo}
        />
      )}

      {mode === "seating" && (
        <SeatingOrderSummaryCard
          event={event}
          step={seatingStep}
          onStepChange={onSeatingStepChange}
          selectedRound={selectedRound}
          selectedSeats={selectedZoneSeats}
          onRemoveSeat={onRemoveZoneSeat}
          quantities={quantities}
          checkoutHref={checkoutHref}
        />
      )}
    </aside>
  );
}

export function EventDetailRelatedSection({ related }: { related: Event[] }) {
  if (related.length === 0) return null;
  return (
    <section
      id="similar-events"
      className="mt-10 rounded-xl border border-gray-200/80 bg-white p-6 shadow-xs sm:p-8"
    >
      <h2 className="mb-6 text-center text-xl font-bold text-[#2B212B] sm:text-[22px]">
        Similar Events
      </h2>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {related.slice(0, 5).map((relEvent) => (
          <EventCard key={relEvent.id} event={relEvent} />
        ))}
      </div>
    </section>
  );
}

interface EventDetailMobileBarProps {
  event: Event;
  mode: ReturnType<typeof resolveTicketingMode>;
  seatingStep: "round" | "seats";
  onSeatingStepChange: (next: "round" | "seats") => void;
  selectedRound: EventRound;
  totalTickets: number;
  appliedPromo: PromoCodeRule | null;
  currency: string;
  payableGrandTotal: number;
  checkoutHref: string;
  onScrollToElement: (id: string) => void;
}

export function EventDetailMobileBar({
  event,
  mode,
  seatingStep,
  onSeatingStepChange,
  selectedRound,
  totalTickets,
  appliedPromo,
  currency,
  payableGrandTotal,
  checkoutHref,
  onScrollToElement,
}: EventDetailMobileBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden">
      <div className="container flex items-center justify-between gap-4 !px-0">
        {mode === "seating" && seatingStep === "round" ? (
          <>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[var(--ev-primary)]">
                Show Time
              </div>
              <div className="truncate text-xs font-bold text-[#2B212B]">
                {selectedRound.date} · {selectedRound.startTime}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onSeatingStepChange("seats");
                onScrollToElement("panel-register");
              }}
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-[var(--ev-primary)] px-7 text-xs font-bold text-[var(--ev-btn-text)] shadow-sm"
            >
              Next
            </button>
          </>
        ) : (
          <>
            <div>
              <div className="text-[11px] text-gray-500">
                {totalTickets} {totalTickets === 1 ? "item" : "items"}
              </div>
              <div className="text-sm font-black text-[var(--ev-primary)]">
                {mode === "registration"
                  ? event.requirePromoToUnlock && !appliedPromo
                    ? formatTicketMoney(0, currency, { zeroAsNumber: true })
                    : "FREE"
                  : formatTicketMoney(payableGrandTotal, currency, {
                      zeroAsNumber: true,
                    })}
              </div>
            </div>

            {totalTickets > 0 &&
            event.status !== "sold_out" &&
            !(event.requirePromoToUnlock && !appliedPromo) ? (
              <Link
                href={checkoutHref}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[var(--ev-primary)] px-7 text-xs font-bold text-[var(--ev-btn-text)] shadow-sm"
              >
                <span>{mode === "registration" ? "Register" : "Buy Ticket"}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => onScrollToElement("panel-register")}
                className="inline-flex h-10 items-center justify-center rounded-full bg-[var(--ev-primary)] px-7 text-xs font-bold text-[var(--ev-btn-text)] shadow-sm"
              >
                {mode === "registration" ? "Register" : "Select Ticket"}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
