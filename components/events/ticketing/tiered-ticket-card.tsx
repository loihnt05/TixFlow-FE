"use client";

import { Check, Minus, Plus } from "lucide-react";
import type { TicketType } from "@/lib/mock/events";
import { formatTicketMoney, stepBundleQuantity } from "./format-utils";

interface TieredQuantityStepperProps {
  ticketName: string;
  qty: number;
  minOrder: number;
  maxAllowed: number;
  onChange: (nextQty: number) => void;
}

export function TieredQuantityStepper({
  ticketName,
  qty,
  minOrder,
  maxAllowed,
  onChange,
}: TieredQuantityStepperProps) {
  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        aria-label={`Decrease ${ticketName}`}
        disabled={qty <= 0}
        onClick={() => onChange(stepBundleQuantity(qty, -1, minOrder, maxAllowed))}
        className={`grid h-9 w-9 place-items-center rounded-md transition-colors ${
          qty > 0
            ? "bg-[var(--ev-primary)] text-[var(--ev-btn-text)] hover:opacity-90"
            : "cursor-not-allowed bg-[#F3F4F6] text-gray-500"
        }`}
      >
        <Minus size={15} strokeWidth={2.5} />
      </button>

      <span
        aria-live="polite"
        className="grid h-9 min-w-[46px] place-items-center rounded-md bg-[#F6F6F6] px-2 text-sm font-bold text-[var(--ev-primary)]"
      >
        {qty}
      </span>

      <button
        type="button"
        aria-label={`Increase ${ticketName}`}
        disabled={qty >= maxAllowed}
        onClick={() => onChange(stepBundleQuantity(qty, 1, minOrder, maxAllowed))}
        className="grid h-9 w-9 place-items-center rounded-md bg-[var(--ev-primary)] text-[var(--ev-btn-text)] transition-opacity hover:opacity-90 disabled:opacity-40"
      >
        <Plus size={15} strokeWidth={2.5} />
      </button>
    </div>
  );
}

interface TieredTicketCardProps {
  ticket: TicketType;
  currency: string;
  eventSoldOut: boolean;
  qty: number;
  groupedInPhase: boolean;
  onChangeQuantity: (ticket: TicketType, nextQty: number) => void;
}

export function TieredTicketCard({
  ticket,
  currency,
  eventSoldOut,
  qty,
  groupedInPhase,
  onChangeQuantity,
}: TieredTicketCardProps) {
  const available = ticket.availableQuantity ?? ticket.quantity - ticket.sold;
  const minOrder = ticket.minPerOrder ?? 1;
  const maxAllowed = Math.min(ticket.maxPerOrder || 10, Math.max(0, available));

  const isNotStarted = ticket.status === "not_started";
  const isEnded = ticket.status === "ended";
  const isSoldOut =
    !isNotStarted && !isEnded && (ticket.status === "sold_out" || available < minOrder);
  const unavailable = isNotStarted || isEnded || isSoldOut || eventSoldOut;

  return (
    <div
      className={
        groupedInPhase
          ? "p-5 transition-colors sm:p-6"
          : `rounded-xl border p-5 transition-all sm:p-6 ${
              qty > 0
                ? "border-[var(--ev-primary)] bg-white"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`
      }
    >
      {/* Top Row: Ticket Name on left | Price + Stepper / Status Pill on right */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-[#2B212B] sm:text-[16.5px]">{ticket.name}</h3>
          {minOrder > 1 && !unavailable && (
            <span className="mt-0.5 inline-block text-[11px] font-semibold text-[var(--ev-primary)]">
              Bundle: {minOrder}–{ticket.maxPerOrder} tickets per order
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <span className="text-sm font-bold text-[var(--ev-primary)] sm:text-[15.5px]">
            {formatTicketMoney(ticket.price, ticket.currency || currency)}
          </span>

          {unavailable ? (
            <span className="inline-flex h-9 items-center rounded-full bg-gray-100 px-4 text-xs font-semibold text-gray-500">
              {isNotStarted ? "Coming Soon" : isEnded ? "Sale Ended" : "Sold Out"}
            </span>
          ) : (
            <TieredQuantityStepper
              ticketName={ticket.name}
              qty={qty}
              minOrder={minOrder}
              maxAllowed={maxAllowed}
              onChange={(nextQty) => onChangeQuantity(ticket, nextQty)}
            />
          )}
        </div>
      </div>

      {/* Multi-line Description */}
      {ticket.description && (
        <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-gray-600 sm:text-[13.5px]">
          {ticket.description}
        </p>
      )}

      {/* Green Checkmark Benefits */}
      {ticket.benefits && ticket.benefits.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {ticket.benefits.map((benefit, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-xs text-gray-600 sm:text-[13px]"
            >
              <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] bg-emerald-500 text-white">
                <Check size={11} strokeWidth={3} />
              </span>
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Sale End / Available On Timestamp */}
      <div className="mt-4 text-xs text-gray-500 sm:text-[13px]">
        <strong className="font-bold text-[#2B212B]">
          {isNotStarted ? "Available on :" : "Until :"}
        </strong>{" "}
        <span>
          {isNotStarted
            ? (ticket.saleStartLabel ?? "04 Nov 2026 00:00")
            : (ticket.saleEndLabel ?? "03 Nov 2026 23:59")}
        </span>
      </div>
    </div>
  );
}
