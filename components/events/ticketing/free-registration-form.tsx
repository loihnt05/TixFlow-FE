"use client";

import Link from "next/link";
import { Info, KeyRound, Tag, X } from "lucide-react";
import type { Event, PromoCodeRule } from "@/lib/mock/events";
import { formatTicketMoney } from "./format-utils";

export interface PromoFeedback {
  type: "success" | "error";
  text: string;
}

interface FreeRegistrationPromoBarProps {
  promoInput: string;
  onPromoInputChange: (value: string) => void;
  appliedPromo: PromoCodeRule | null;
  promoFeedback: PromoFeedback | null;
  onSubmit: (e: React.FormEvent) => void;
  onClear: () => void;
}

export function FreeRegistrationPromoBar({
  promoInput,
  onPromoInputChange,
  appliedPromo,
  promoFeedback,
  onSubmit,
  onClear,
}: FreeRegistrationPromoBarProps) {
  return (
    <div
      id="promo-input"
      className="rounded-xl border border-gray-200/80 bg-white px-5 py-4 shadow-xs sm:px-7 sm:py-4.5"
    >
      <form
        onSubmit={onSubmit}
        className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
      >
        <label
          htmlFor="zipevent-reg-promo-field"
          className="text-xs font-medium text-[#2B212B] sm:text-[13.5px]"
        >
          If you have a promotional code, please enter it here.
        </label>

        <div className="flex items-center rounded-full border border-[var(--ev-primary)] bg-white py-1 pl-4 pr-1 sm:w-[295px]">
          <input
            id="zipevent-reg-promo-field"
            type="text"
            value={promoInput}
            onChange={(e) => onPromoInputChange(e.target.value.toUpperCase())}
            placeholder="PROMO CODE"
            className="min-w-0 flex-1 bg-transparent text-xs font-semibold uppercase tracking-wide text-[#2B212B] outline-none placeholder:font-normal placeholder:text-gray-400"
          />
          {appliedPromo ? (
            <button
              type="button"
              onClick={onClear}
              aria-label="Remove promo code"
              className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3.5 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-200"
            >
              <X size={12} />
              <span>Clear</span>
            </button>
          ) : (
            <button
              type="submit"
              className="rounded-full bg-[var(--ev-primary)] px-4 py-1.5 text-xs font-bold text-[var(--ev-btn-text)] transition-opacity hover:opacity-90"
            >
              Apply
            </button>
          )}
        </div>
      </form>

      {promoFeedback && (
        <div
          className={`mt-2.5 flex items-center gap-1.5 text-xs font-medium ${
            promoFeedback.type === "success" ? "text-emerald-600" : "text-[var(--ev-primary)]"
          }`}
        >
          <Tag size={13} />
          <span>{promoFeedback.text}</span>
        </div>
      )}
    </div>
  );
}

export function FreeRegistrationPromoGate({
  promoCodes,
  onSelectDemoCode,
}: {
  promoCodes?: PromoCodeRule[];
  onSelectDemoCode: (code: string) => void;
}) {
  return (
    <div className="py-8 text-center">
      <p className="text-sm font-medium text-[#2B212B] sm:text-[15.5px]">
        This event requires a <strong className="font-extrabold">PROMO CODE</strong> to
        register/get ticket.
      </p>
      {promoCodes && promoCodes.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-gray-400">
            <KeyRound size={12} />
            <span>Demo code:</span>
          </span>
          {promoCodes.map((rule) => (
            <button
              key={rule.code}
              type="button"
              onClick={() => onSelectDemoCode(rule.code)}
              className="rounded-full border border-dashed border-[var(--ev-primary)] bg-[var(--ev-soft)] px-3 py-1 text-xs font-bold text-[var(--ev-primary)] transition-transform hover:scale-105"
            >
              {rule.code}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export interface FreeRegistrationSummaryCardProps {
  event: Event;
  quantities: Record<string, number>;
  selectedAddons: Record<string, string[]>;
  appliedPromo: PromoCodeRule | null;
  checkoutHref: string;
  totalTickets: number;
}

export function FreeRegistrationSummaryCard({
  event,
  quantities,
  selectedAddons,
  appliedPromo,
  checkoutHref,
  totalTickets,
}: FreeRegistrationSummaryCardProps) {
  const isLockedByPromo = Boolean(event.requirePromoToUnlock) && !appliedPromo;
  const canRegister = !isLockedByPromo && totalTickets > 0 && event.status !== "sold_out";
  const currency = event.currency ?? event.ticketTypes[0]?.currency ?? "THB";

  return (
    <div className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-xs sm:p-6">
      {/* Header: Registration (i) */}
      <div className="flex items-center gap-1.5">
        <h3 className="text-lg font-bold text-[#2B212B]">Registration</h3>
        <span
          title="Free digital e-Ticket registration with instant QR confirmation"
          className="inline-flex text-gray-500"
        >
          <Info size={15} />
        </span>
      </div>

      {/* Selected Free Ticket Rows */}
      <div className="mt-4 border-b border-gray-100 pb-4">
        <div className="text-xs font-bold text-[var(--ev-primary)]">Ticket</div>

        {isLockedByPromo || totalTickets === 0 ? (
          <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
            <span>---</span>
            <span>---</span>
          </div>
        ) : (
          <div className="mt-2 space-y-2">
            {event.ticketTypes.map((ticket) => {
              const qty = quantities[ticket.id] ?? 0;
              if (qty <= 0) return null;
              const addons = (selectedAddons[ticket.id] ?? [])
                .map((id) => ticket.addons?.find((a) => a.id === id))
                .filter(Boolean);

              return (
                <div key={ticket.id} className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2 text-[13px] text-[#2B212B]">
                    <span>
                      {qty} x {ticket.name}
                    </span>
                    <span className="shrink-0 font-semibold">FREE</span>
                  </div>
                  {addons.map((addon) =>
                    addon ? (
                      <div
                        key={addon.id}
                        className="flex items-start justify-between gap-2 pl-3 text-[11.5px] text-gray-500"
                      >
                        <span>+ {addon.name}</span>
                        <span className="shrink-0 font-medium">FREE</span>
                      </div>
                    ) : null,
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Grand Total Soft Highlight Box */}
      <div className="mt-4 flex items-center justify-between rounded-lg bg-[var(--ev-soft)] px-4 py-3 text-sm font-bold text-[var(--ev-primary)]">
        <span>Grand Total</span>
        <span>
          {isLockedByPromo || totalTickets === 0
            ? formatTicketMoney(0, currency, { zeroAsNumber: true })
            : "FREE"}
        </span>
      </div>

      {/* Primary Pill CTA: Register */}
      <Link
        href={checkoutHref}
        aria-disabled={!canRegister}
        className={`mt-4 flex h-11 w-full items-center justify-center rounded-full text-sm font-bold transition-all ${
          canRegister
            ? "bg-[var(--ev-primary)] text-[var(--ev-btn-text)] shadow-sm hover:opacity-92 active:scale-[0.99]"
            : "pointer-events-none bg-[var(--ev-primary)] text-[var(--ev-btn-text)] opacity-75"
        }`}
      >
        {event.status === "sold_out" ? "Registration Closed" : "Register"}
      </Link>
    </div>
  );
}
