"use client";

import Link from "next/link";
import { Info, X } from "lucide-react";
import type { Event, EventRound } from "@/lib/mock/events";
import { AcceptedPaymentsBlock, formatTicketMoney } from "./format-utils";
import type { SelectedZoneSeat } from "./seating-arena-map";
import { formatShortDate } from "./seating-round-selector";

export function SeatingOrderSummaryCard({
  event,
  step,
  onStepChange,
  selectedRound,
  selectedSeats,
  onRemoveSeat,
  quantities = {},
  checkoutHref,
}: {
  event: Event;
  step: "round" | "seats";
  onStepChange: (next: "round" | "seats") => void;
  selectedRound: EventRound;
  selectedSeats: SelectedZoneSeat[];
  onRemoveSeat: (key: string) => void;
  quantities?: Record<string, number>;
  checkoutHref: string;
}) {
  const currency = event.currency ?? event.ticketTypes[0]?.currency ?? "VND";
  const isTimeslotTicketsMode = event.roundBookingType === "tickets";

  const timeslotCount = event.ticketTypes.reduce(
    (sum, t) => sum + (quantities[t.id] ?? 0),
    0,
  );
  const timeslotTotal = event.ticketTypes.reduce(
    (sum, t) => sum + t.price * (quantities[t.id] ?? 0),
    0,
  );

  const itemCount = isTimeslotTicketsMode ? timeslotCount : selectedSeats.length;
  const grandTotal = isTimeslotTicketsMode
    ? timeslotTotal
    : selectedSeats.reduce((sum, s) => sum + s.price, 0);

  return (
    <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-xs sm:p-6">
      {/* Header: Order (i) */}
      <div className="flex items-center gap-1.5">
        <h3 className="text-lg font-bold text-[#2B212B]">Order</h3>
        <span
          title="Select show round, zone, and tickets"
          className="inline-flex text-gray-500"
        >
          <Info size={15} />
        </span>
      </div>

      {/* Show Time Block */}
      <div className="mt-4">
        <div className="text-xs font-bold text-[var(--ev-primary)]">Show Time</div>
        <p className="mt-1 text-[13px] leading-relaxed text-[#2B212B]">
          {formatShortDate(selectedRound.date)} | {selectedRound.title}
        </p>
      </div>

      {step === "round" ? (
        <button
          type="button"
          disabled={event.status === "sold_out"}
          onClick={() => onStepChange("seats")}
          className="mt-6 flex h-11 w-full items-center justify-center rounded-full bg-[var(--ev-primary)] text-sm font-bold text-[var(--ev-btn-text)] shadow-xs transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {event.status === "sold_out" ? "Sold Out" : "Next"}
        </button>
      ) : (
        <>
          <div className="mt-4 border-t border-gray-100 pt-4">
            <div className="text-xs font-bold text-[var(--ev-primary)]">
              {isTimeslotTicketsMode
                ? `Selected Ticket (${itemCount})`
                : `Selected Seat (${selectedSeats.length})`}
            </div>

            {isTimeslotTicketsMode ? (
              itemCount === 0 ? (
                <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                  <span>---</span>
                  <span>---</span>
                </div>
              ) : (
                <div className="mt-2.5 space-y-2">
                  {event.ticketTypes.map((t) => {
                    const q = quantities[t.id] ?? 0;
                    if (q <= 0) return null;
                    return (
                      <div
                        key={t.id}
                        className="flex items-start justify-between gap-2 text-[13px] text-[#2B212B]"
                      >
                        <span>
                          {q} x {t.name}
                        </span>
                        <span className="shrink-0 font-medium">
                          {formatTicketMoney(t.price * q, t.currency || currency, {
                            zeroAsNumber: true,
                          })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )
            ) : selectedSeats.length === 0 ? (
              <p className="mt-2 text-xs text-gray-400">
                Click an available seat on the map to add it to your order.
              </p>
            ) : (
              <div className="mt-2.5 space-y-2">
                {selectedSeats.map((s) => (
                  <div
                    key={s.key}
                    className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-[#2B212B]"
                  >
                    <div>
                      <span className="font-bold">Zone {s.zoneId}</span> · Seat{" "}
                      <span className="font-bold">{s.seatLabel}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">
                        {formatTicketMoney(s.price, s.currency, { zeroAsNumber: true })}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveSeat(s.key)}
                        aria-label={`Remove seat ${s.seatLabel}`}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-lg bg-[var(--ev-soft)] px-4 py-3 text-sm font-bold text-[var(--ev-primary)]">
            <span>Grand Total</span>
            <span>{formatTicketMoney(grandTotal, currency, { zeroAsNumber: true })}</span>
          </div>

          <Link
            href={checkoutHref}
            aria-disabled={itemCount === 0 || event.status === "sold_out"}
            className={`mt-4 flex h-11 w-full items-center justify-center rounded-full text-sm font-bold transition-all ${
              itemCount > 0 && event.status !== "sold_out"
                ? "bg-[var(--ev-primary)] text-[var(--ev-btn-text)] shadow-sm hover:opacity-92"
                : "pointer-events-none bg-[var(--ev-primary)] text-[var(--ev-btn-text)] opacity-75"
            }`}
          >
            Buy Ticket
          </Link>

          <AcceptedPaymentsBlock />
        </>
      )}
    </div>
  );
}
