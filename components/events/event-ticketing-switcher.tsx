"use client";

import type { CSSProperties } from "react";
import {
  resolveTicketingMode,
  type Event,
  type EventRound,
  type PromoCodeRule,
  type TicketType,
} from "@/lib/mock/events";
import { FreeRegistrationLeftPanel } from "./ticketing/free-registration-panel";
import { TieredTicketsLeftPanel } from "./ticketing/tiered-tickets-panel";
import {
  SeatingRoundsLeftPanel,
  type SelectedZoneSeat,
} from "./ticketing/seating-rounds-panel";

export type ResolvedTicketingMode = ReturnType<typeof resolveTicketingMode>;

export function buildInitialQuantities(
  event: Event,
  mode: ResolvedTicketingMode,
): Record<string, number> {
  const init: Record<string, number> = {};
  event.ticketTypes.forEach((t, idx) => {
    if (
      event.defaultSelectedTicketId &&
      t.id === event.defaultSelectedTicketId &&
      t.status === "available"
    ) {
      init[t.id] = t.minPerOrder ?? 1;
    } else if (
      mode === "registration" &&
      !event.requirePromoToUnlock &&
      idx === 0 &&
      t.status === "available"
    ) {
      init[t.id] = 1;
    } else if (
      mode === "seating" &&
      event.roundBookingType === "tickets" &&
      idx === 0 &&
      t.status === "available"
    ) {
      init[t.id] = 1;
    } else {
      init[t.id] = 0;
    }
  });
  return init;
}

export function buildEventThemeVars(event: Event): CSSProperties {
  const isDarkTheme = event.theme?.mode === "dark";
  const primaryColor = event.theme?.primaryColor ?? "#ef5360";
  const primaryHover = event.theme?.primaryHover ?? "#ec3746";
  const btnTextColor = event.theme?.buttonTextColor ?? "#ffffff";
  const softBgColor = event.theme?.softBgColor ?? "#FFF0F1";
  const pageBgColor = event.theme?.pageBgColor ?? (isDarkTheme ? "#000000" : "#F6F6F6");
  const pageBgImage = event.theme?.pageBgImage;

  return {
    "--ev-primary": primaryColor,
    "--ev-primary-hover": primaryHover,
    "--ev-btn-text": btnTextColor,
    "--ev-soft": softBgColor,
    backgroundColor: pageBgColor,
    ...(pageBgImage
      ? {
          backgroundImage: `url("${pageBgImage}")`,
          backgroundSize: "cover",
          backgroundPosition: "center top",
          backgroundAttachment: "fixed",
        }
      : {}),
  } as CSSProperties;
}

export function buildEventCheckoutHref({
  event,
  mode,
  isTimeslotTicketsMode,
  quantities,
  appliedPromo,
  selectedAddons,
  selectedRound,
  selectedZoneSeats,
}: {
  event: Event;
  mode: ResolvedTicketingMode;
  isTimeslotTicketsMode: boolean;
  quantities: Record<string, number>;
  appliedPromo: PromoCodeRule | null;
  selectedAddons: Record<string, string[]>;
  selectedRound: EventRound;
  selectedZoneSeats: SelectedZoneSeat[];
}): string {
  const params = new URLSearchParams();
  params.set("event", event.slug);

  if (mode === "seating" && !isTimeslotTicketsMode) {
    const primaryTicketId =
      selectedZoneSeats[0]?.ticketTypeId ?? event.ticketTypes[0]?.id ?? "";
    params.set("ticket", primaryTicketId);
    params.set("quantity", String(Math.max(1, selectedZoneSeats.length)));
    if (selectedRound.sessionId) {
      params.set("sessionId", selectedRound.sessionId);
    }
    params.set(
      "round",
      `${selectedRound.date} · ${selectedRound.startTime}-${selectedRound.endTime}`,
    );
    if (selectedZoneSeats.length > 0) {
      const backendIds = selectedZoneSeats
        .map((s) => s.seatId)
        .filter((id): id is string => Boolean(id));
      if (backendIds.length > 0) {
        params.set("seats", backendIds.join(","));
      }
      params.set(
        "seatLabels",
        selectedZoneSeats.map((s) => `${s.zoneId}-${s.seatLabel}`).join(","),
      );
      params.set("zone", selectedZoneSeats[0].zoneId);
    }
    return `/checkout?${params.toString()}`;
  }

  const activeEntries = event.ticketTypes
    .map((t) => ({ ticket: t, qty: quantities[t.id] ?? 0 }))
    .filter((entry) => entry.qty > 0);

  const primary = activeEntries[0];
  params.set("ticket", primary?.ticket.id ?? event.ticketTypes[0]?.id ?? "");
  params.set("quantity", String(primary?.qty ?? 1));

  if (mode === "seating" && isTimeslotTicketsMode) {
    if (selectedRound.sessionId) {
      params.set("sessionId", selectedRound.sessionId);
    }
    params.set(
      "round",
      `${selectedRound.date} · ${selectedRound.startTime}-${selectedRound.endTime}`,
    );
  }

  if (activeEntries.length > 0) {
    params.set("items", activeEntries.map((e) => `${e.ticket.id}:${e.qty}`).join(","));
  }
  if (appliedPromo) {
    params.set("promo", appliedPromo.code);
  }
  const addonNames = Object.entries(selectedAddons).flatMap(([tId, aIds]) => {
    const t = event.ticketTypes.find((cand) => cand.id === tId);
    return aIds
      .map((id) => t?.addons?.find((a) => a.id === id)?.name)
      .filter((n): n is string => Boolean(n));
  });
  if (addonNames.length > 0) {
    params.set("addons", addonNames.join(" | "));
  }

  return `/checkout?${params.toString()}`;
}

interface EventTicketingModeSwitcherProps {
  event: Event;
  mode: ResolvedTicketingMode;
  quantities: Record<string, number>;
  selectedAddons: Record<string, string[]>;
  appliedPromo: PromoCodeRule | null;
  onApplyPromo: (rule: PromoCodeRule | null) => void;
  onChangeQuantity: (ticket: TicketType, nextQty: number) => void;
  onSelectSingleTicket: (ticket: TicketType) => void;
  onToggleAddon: (ticketId: string, addonId: string) => void;
  seatingStep: "round" | "seats";
  onSeatingStepChange: (step: "round" | "seats") => void;
  selectedRound: EventRound;
  onSelectRound: (round: EventRound) => void;
  activeZoneId: string;
  onSelectZone: (zoneId: string) => void;
  selectedZoneSeats: SelectedZoneSeat[];
  onToggleZoneSeat: (seat: SelectedZoneSeat, maxPerOrder: number) => void;
  onOpenMarketplace: () => void;
}

export function EventTicketingModeSwitcher({
  event,
  mode,
  quantities,
  selectedAddons,
  appliedPromo,
  onApplyPromo,
  onChangeQuantity,
  onSelectSingleTicket,
  onToggleAddon,
  seatingStep,
  onSeatingStepChange,
  selectedRound,
  onSelectRound,
  activeZoneId,
  onSelectZone,
  selectedZoneSeats,
  onToggleZoneSeat,
  onOpenMarketplace,
}: EventTicketingModeSwitcherProps) {
  if (mode === "registration") {
    return (
      <FreeRegistrationLeftPanel
        event={event}
        quantities={quantities}
        selectedAddons={selectedAddons}
        onChangeQuantity={onChangeQuantity}
        onSelectSingleTicket={onSelectSingleTicket}
        onToggleAddon={onToggleAddon}
        appliedPromo={appliedPromo}
        onApplyPromo={onApplyPromo}
      />
    );
  }

  if (mode === "tiered") {
    return (
      <TieredTicketsLeftPanel
        event={event}
        quantities={quantities}
        onChangeQuantity={onChangeQuantity}
        appliedPromo={appliedPromo}
        onApplyPromo={onApplyPromo}
      />
    );
  }

  if (mode === "seating") {
    return (
      <SeatingRoundsLeftPanel
        event={event}
        step={seatingStep}
        onStepChange={onSeatingStepChange}
        selectedRound={selectedRound}
        onSelectRound={onSelectRound}
        activeZoneId={activeZoneId}
        onSelectZone={onSelectZone}
        selectedSeats={selectedZoneSeats}
        onToggleSeat={onToggleZoneSeat}
        quantities={quantities}
        onChangeQuantity={onChangeQuantity}
        onOpenMarketplace={onOpenMarketplace}
      />
    );
  }

  return null;
}
