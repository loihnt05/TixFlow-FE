"use client";

import {
  Calendar,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Tag,
  Ticket,
} from "lucide-react";
import type { Event, PromoCodeRule, TicketType } from "@/lib/mock/events";
import { formatTicketMoney } from "@/components/events/ticketing/format-utils";

export interface CheckoutCartLine {
  ticket: TicketType;
  quantity: number;
}

interface CheckoutOrderSummaryProps {
  event: Event;
  cartLines: CheckoutCartLine[];
  currency: string;
  roundLabel?: string;
  zoneLabel?: string;
  seatLabels?: string[];
  addonsLabel?: string;
  appliedPromoRule: PromoCodeRule | null;
  discountAmount: number;
  isVatExclusive: boolean;
  vatRate: number;
  exclusiveVatAmount: number;
  displayedTotal: number;
  isFreeRegistration: boolean;
  submitting: boolean;
  submitDisabled: boolean;
  waitingForTurn: boolean;
}

export function CheckoutOrderSummary({
  event,
  cartLines,
  currency,
  roundLabel,
  zoneLabel,
  seatLabels,
  addonsLabel,
  appliedPromoRule,
  discountAmount,
  isVatExclusive,
  vatRate,
  exclusiveVatAmount,
  displayedTotal,
  isFreeRegistration,
  submitting,
  submitDisabled,
  waitingForTurn,
}: CheckoutOrderSummaryProps) {
  return (
    <aside className="h-fit space-y-4 lg:sticky lg:top-24">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="text-base font-bold text-[#2B212B]">
          {isFreeRegistration ? "Registration" : "Order Summary"}
        </h3>

        {/* Event Card preview */}
        <div className="mt-4 flex gap-3 border-b border-gray-100 pb-4">
          <img
            src={event.thumbnailImage}
            alt={event.title}
            className="h-20 w-16 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0 flex-1">
            <h4 className="line-clamp-2 text-xs font-bold text-[#2B212B] sm:text-sm">
              {event.title}
            </h4>
            {roundLabel && (
              <div className="mt-1 flex items-center gap-1 text-[11px] text-gray-500">
                <Calendar size={11} className="text-[#ef5360]" />
                <span>{roundLabel}</span>
              </div>
            )}
            {zoneLabel && (
              <div className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-500">
                <MapPin size={11} className="text-[#ef5360]" />
                <span>
                  Zone {zoneLabel}
                  {seatLabels && seatLabels.length > 0
                    ? ` (${seatLabels.join(", ")})`
                    : ""}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Selected Line Items */}
        <div className="space-y-2 border-b border-gray-100 py-4 text-xs text-gray-700">
          {cartLines.map((line) => (
            <div
              key={line.ticket.id}
              className="flex items-start justify-between gap-2"
            >
              <span className="flex items-center gap-1.5">
                <Ticket size={12} className="shrink-0 text-[#ef5360]" />
                <span>
                  {line.quantity} × {line.ticket.name}
                </span>
              </span>
              <span className="shrink-0 font-semibold">
                {line.ticket.price === 0
                  ? "FREE"
                  : formatTicketMoney(line.ticket.price * line.quantity, currency, {
                      zeroAsNumber: true,
                    })}
              </span>
            </div>
          ))}

          {addonsLabel && (
            <div className="pl-4 text-[11px] text-gray-500">+ {addonsLabel}</div>
          )}

          {appliedPromoRule && discountAmount > 0 && (
            <div className="flex items-center justify-between pt-1 font-semibold text-emerald-600">
              <span className="inline-flex items-center gap-1">
                <Tag size={12} />
                Promo ({appliedPromoRule.code})
              </span>
              <span>
                -{formatTicketMoney(discountAmount, currency, { zeroAsNumber: true })}
              </span>
            </div>
          )}

          {isVatExclusive && exclusiveVatAmount > 0 && (
            <div className="flex items-center justify-between pt-1 text-gray-500">
              <span>VAT ({Math.round(vatRate * 100)}%)</span>
              <span>
                {formatTicketMoney(exclusiveVatAmount, currency, {
                  zeroAsNumber: true,
                })}
              </span>
            </div>
          )}
        </div>

        {/* Grand Total */}
        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#FFF0F1] px-4 py-3">
          <span className="text-sm font-bold text-[#ef5360]">Grand Total</span>
          <span className="text-base font-black text-[#ef5360]">
            {isFreeRegistration
              ? "FREE"
              : formatTicketMoney(displayedTotal, currency, {
                  zeroAsNumber: true,
                })}
          </span>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitDisabled}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#ef5360] py-3.5 text-xs font-bold text-white shadow-md transition-all hover:bg-[#ec3746] hover:shadow-lg active:scale-98 sm:text-sm"
        >
          <LockKeyhole size={16} />
          <span>
            {submitting
              ? "Processing…"
              : waitingForTurn
                ? "Đang chờ lượt giữ vé"
                : isFreeRegistration
                  ? "Confirm Registration"
                  : `Confirm & Pay · ${formatTicketMoney(displayedTotal, currency, {
                      zeroAsNumber: true,
                    })}`}
          </span>
        </button>

        <p className="mt-4 text-center text-[11px] text-gray-400">
          By confirming, you agree to TixFlow Terms of Service and Event Admission
          Rules.
        </p>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
          <ShieldCheck size={16} className="text-emerald-500" />
          <span>Security Guarantee</span>
        </div>
        <p className="mt-1 text-[11px] text-gray-500">
          All transactions are encrypted with 256-bit bank-grade SSL security.
        </p>
      </div>
    </aside>
  );
}
