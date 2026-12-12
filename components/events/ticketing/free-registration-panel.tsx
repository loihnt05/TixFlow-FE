"use client";

import { useState } from "react";
import type { Event, PromoCodeRule, TicketType } from "@/lib/mock/events";
import {
  FreeRegistrationPromoBar,
  FreeRegistrationPromoGate,
  FreeRegistrationSummaryCard,
  type PromoFeedback,
} from "./free-registration-form";
import { FreeRegistrationTicketList } from "./free-registration-ticket-list";

export { FreeRegistrationSummaryCard };

interface FreeRegistrationPanelProps {
  event: Event;
  quantities: Record<string, number>;
  selectedAddons: Record<string, string[]>;
  onChangeQuantity: (ticket: TicketType, nextQty: number) => void;
  onSelectSingleTicket?: (ticket: TicketType) => void;
  onToggleAddon: (ticketId: string, addonId: string) => void;
  appliedPromo: PromoCodeRule | null;
  onApplyPromo: (rule: PromoCodeRule | null) => void;
  checkoutHref: string;
  totalTickets: number;
}

export function FreeRegistrationLeftPanel({
  event,
  quantities,
  selectedAddons,
  onChangeQuantity,
  onSelectSingleTicket,
  onToggleAddon,
  appliedPromo,
  onApplyPromo,
}: Pick<
  FreeRegistrationPanelProps,
  | "event"
  | "quantities"
  | "selectedAddons"
  | "onChangeQuantity"
  | "onSelectSingleTicket"
  | "onToggleAddon"
  | "appliedPromo"
  | "onApplyPromo"
>) {
  const [promoInput, setPromoInput] = useState(appliedPromo?.code ?? "");
  const [promoFeedback, setPromoFeedback] = useState<PromoFeedback | null>(null);

  const isRadioMode = event.registrationStyle === "radio";
  const requiresPromo = Boolean(event.requirePromoToUnlock);
  const showPromoBox = Boolean(
    requiresPromo || event.enablePromoCode || (event.promoCodes && event.promoCodes.length > 0),
  );
  const isLockedByPromo = requiresPromo && !appliedPromo;

  function applyCodeValue(raw: string) {
    const cleaned = raw.trim().toUpperCase();
    if (!cleaned) {
      onApplyPromo(null);
      setPromoFeedback(null);
      return;
    }
    const rules = event.promoCodes ?? [];
    const matched = rules.find((r) => r.code.toUpperCase() === cleaned);
    if (matched) {
      onApplyPromo(matched);
      setPromoFeedback({
        type: "success",
        text: "Invite / promotional code verified! Tickets unlocked below.",
      });
      // Automatically select 1 ticket if unlocked and none selected yet
      const firstAvail = event.ticketTypes.find((t) => t.status === "available");
      if (firstAvail && (quantities[firstAvail.id] ?? 0) === 0) {
        onChangeQuantity(firstAvail, 1);
      }
    } else {
      const sampleCodes = rules.map((r) => r.code).join(", ");
      setPromoFeedback({
        type: "error",
        text: sampleCodes
          ? `Invalid code. Try demo code: ${sampleCodes}`
          : "Invalid or expired promotional code.",
      });
    }
  }

  function handlePromoSubmit(e: React.FormEvent) {
    e.preventDefault();
    applyCodeValue(promoInput);
  }

  function clearPromo() {
    setPromoInput("");
    onApplyPromo(null);
    setPromoFeedback(null);
  }

  return (
    <div id="panel-register" className="scroll-mt-32 space-y-5">
      {/* Optional Zipevent Promo Code Input Bar (e.g. Suki Teenoi x Coke Fest 2026) */}
      {showPromoBox && (
        <FreeRegistrationPromoBar
          promoInput={promoInput}
          onPromoInputChange={setPromoInput}
          appliedPromo={appliedPromo}
          promoFeedback={promoFeedback}
          onSubmit={handlePromoSubmit}
          onClear={clearPromo}
        />
      )}

      {/* Main Tickets Panel */}
      <section className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="mb-6 text-center text-xl font-bold text-[#2B212B] sm:text-[22px]">
          Tickets
        </h2>

        {isLockedByPromo ? (
          /* Authentic Zipevent Promo-Code-Locked Gate (e.g. Suki Teenoi x Coke Fest 2026) */
          <FreeRegistrationPromoGate
            promoCodes={event.promoCodes}
            onSelectDemoCode={(code) => {
              setPromoInput(code);
              applyCodeValue(code);
            }}
          />
        ) : (
          <FreeRegistrationTicketList
            event={event}
            quantities={quantities}
            selectedAddons={selectedAddons}
            isRadioMode={isRadioMode}
            onChangeQuantity={onChangeQuantity}
            onSelectSingleTicket={onSelectSingleTicket}
            onToggleAddon={onToggleAddon}
          />
        )}
      </section>
    </div>
  );
}
