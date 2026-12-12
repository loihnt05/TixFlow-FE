"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  resolveTicketingMode,
  type Event,
  type EventRound,
  type PromoCodeRule,
  type TicketType,
} from "@/lib/mock/events";
import {
  EventDetailHero,
  EventDetailSubnav,
  EventPosterLightbox,
} from "./event-detail-hero";
import { EventDetailInfoPanels } from "./event-detail-info-panels";
import {
  EventDetailBookingSidebar,
  EventDetailMobileBar,
  EventDetailRelatedSection,
} from "./event-detail-sidebar";
import { FreeRegistrationLeftPanel } from "./ticketing/free-registration-panel";
import { TieredTicketsLeftPanel } from "./ticketing/tiered-tickets-panel";
import {
  buildEffectiveRounds,
  buildEffectiveZones,
  SeatingRoundsLeftPanel,
  type SelectedZoneSeat,
} from "./ticketing/seating-rounds-panel";
import { ResaleMarketplacePanel } from "./ticketing/resale-marketplace-panel";

const fallbackHeroPoster =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=82";

const shortDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

function buildInitialQuantities(event: Event, mode: ReturnType<typeof resolveTicketingMode>) {
  const init: Record<string, number> = {};
  event.ticketTypes.forEach((t, idx) => {
    if (event.defaultSelectedTicketId && t.id === event.defaultSelectedTicketId && t.status === "available") {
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

export function EventDetailView({
  event,
  related,
}: {
  event: Event;
  related: Event[];
}) {
  const mode = useMemo(() => resolveTicketingMode(event), [event]);
  const currency = event.currency ?? event.ticketTypes[0]?.currency ?? "VND";

  // Cover & Poster image state with graceful fallback
  const [posterSrc, setPosterSrc] = useState(event.thumbnailImage || event.coverImage);
  const [coverSrc, setCoverSrc] = useState(event.coverImage || event.thumbnailImage);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setPosterSrc(event.thumbnailImage || event.coverImage);
    setCoverSrc(event.coverImage || event.thumbnailImage);
  }, [event.thumbnailImage, event.coverImage, event.id]);

  // Sub-navigation & scroll state
  const [subNavTab, setSubNavTab] = useState<"info" | "resale">("info");
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [calendarMenuOpen, setCalendarMenuOpen] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [copied, setCopied] = useState(false);

  const heroRef = useRef<HTMLDivElement>(null);

  // Ticket quantities & add-ons & promo state
  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    buildInitialQuantities(event, mode)
  );
  const [selectedAddons, setSelectedAddons] = useState<Record<string, string[]>>({});
  const [appliedPromo, setAppliedPromo] = useState<PromoCodeRule | null>(null);

  // Format C state: Date & Round -> Zone -> Seats (or Cinema Time-Slot Tickets)
  const effectiveRounds = useMemo(() => buildEffectiveRounds(event), [event]);
  const effectiveZones = useMemo(() => buildEffectiveZones(event), [event]);
  const [seatingStep, setSeatingStep] = useState<"round" | "seats">("round");
  const [selectedRound, setSelectedRound] = useState<EventRound>(effectiveRounds[0]);
  const [activeZoneId, setActiveZoneId] = useState<string>(
    effectiveZones[0]?.id ?? "A1"
  );
  const [selectedZoneSeats, setSelectedZoneSeats] = useState<SelectedZoneSeat[]>([]);

  // Reset state if navigating between event slugs client-side
  useEffect(() => {
    setQuantities(buildInitialQuantities(event, mode));
    setSelectedAddons({});
    setAppliedPromo(null);
    setSubNavTab("info");
    setSeatingStep("round");
    setSelectedRound(effectiveRounds[0]);
    setActiveZoneId(effectiveZones[0]?.id ?? "A1");
    setSelectedZoneSeats([]);
  }, [event, mode, effectiveRounds, effectiveZones]);

  useEffect(() => {
    try {
      const saved = new Set<string>(
        JSON.parse(localStorage.getItem("tixflow-favorites") ?? "[]") as string[]
      );
      setFavorite(saved.has(event.slug));
    } catch {
      setFavorite(false);
    }
  }, [event.slug]);

  useEffect(() => {
    const onScroll = () => {
      const heroBottom = heroRef.current?.getBoundingClientRect().bottom ?? 100;
      setScrolledPastHero(heroBottom < 68);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function toggleFavorite() {
    const saved = new Set<string>(
      JSON.parse(localStorage.getItem("tixflow-favorites") ?? "[]") as string[]
    );
    if (saved.has(event.slug)) saved.delete(event.slug);
    else saved.add(event.slug);
    localStorage.setItem("tixflow-favorites", JSON.stringify([...saved]));
    setFavorite(saved.has(event.slug));
  }

  async function shareEvent() {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  }

  function handleChangeQuantity(ticket: TicketType, nextQty: number) {
    setQuantities((prev) => ({ ...prev, [ticket.id]: nextQty }));
  }

  function handleSelectSingleTicket(ticket: TicketType) {
    const next: Record<string, number> = {};
    event.ticketTypes.forEach((t) => {
      next[t.id] = t.id === ticket.id ? 1 : 0;
    });
    setQuantities(next);
  }

  function handleToggleAddon(ticketId: string, addonId: string) {
    setSelectedAddons((prev) => {
      const cur = prev[ticketId] ?? [];
      const next = cur.includes(addonId)
        ? cur.filter((id) => id !== addonId)
        : [...cur, addonId];
      return { ...prev, [ticketId]: next };
    });
  }

  function handleToggleZoneSeat(seat: SelectedZoneSeat, maxPerOrder: number) {
    setSelectedZoneSeats((prev) => {
      const exists = prev.some((s) => s.key === seat.key);
      if (exists) return prev.filter((s) => s.key !== seat.key);
      if (prev.length >= maxPerOrder) return prev;
      return [...prev, seat];
    });
  }

  function handleRemoveZoneSeat(key: string) {
    setSelectedZoneSeats((prev) => prev.filter((s) => s.key !== key));
  }

  function scrollToElement(id: string) {
    if (subNavTab !== "info") {
      setSubNavTab("info");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 80);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  const isTimeslotTicketsMode = mode === "seating" && event.roundBookingType === "tickets";

  // Price & Cart Calculations
  const totalTickets =
    mode === "seating" && !isTimeslotTicketsMode
      ? selectedZoneSeats.length
      : event.ticketTypes.reduce((sum, t) => sum + (quantities[t.id] ?? 0), 0);

  const subtotal =
    mode === "seating" && !isTimeslotTicketsMode
      ? selectedZoneSeats.reduce((sum, s) => sum + s.price, 0)
      : event.ticketTypes.reduce(
          (sum, t) => sum + t.price * (quantities[t.id] ?? 0),
          0
        );

  const discountAmount = useMemo(() => {
    if (!appliedPromo || subtotal <= 0) return 0;
    if (appliedPromo.discountType === "percent") {
      return Math.min(subtotal, (subtotal * appliedPromo.amount) / 100);
    }
    return Math.min(subtotal, appliedPromo.amount);
  }, [appliedPromo, subtotal]);

  const netAfterPromo = Math.max(0, subtotal - discountAmount);
  const vatRate = event.vatRate ?? 0;
  const vatIncluded = event.vatIncluded !== false;
  const payableGrandTotal =
    vatRate > 0 && !vatIncluded && netAfterPromo > 0
      ? netAfterPromo * (1 + vatRate)
      : netAfterPromo;

  // Build Checkout URL preserving full backend hold/checkout compatibility + multi-item/round/seat metadata
  const checkoutHref = useMemo(() => {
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
        `${selectedRound.date} · ${selectedRound.startTime}-${selectedRound.endTime}`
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
          selectedZoneSeats.map((s) => `${s.zoneId}-${s.seatLabel}`).join(",")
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
        `${selectedRound.date} · ${selectedRound.startTime}-${selectedRound.endTime}`
      );
    }

    if (activeEntries.length > 0) {
      params.set(
        "items",
        activeEntries.map((e) => `${e.ticket.id}:${e.qty}`).join(",")
      );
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
  }, [
    event.slug,
    event.ticketTypes,
    mode,
    isTimeslotTicketsMode,
    quantities,
    appliedPromo,
    selectedAddons,
    selectedRound,
    selectedZoneSeats,
  ]);

  // Per-Event Custom Zipevent Theme & Wallpaper Skin Engine
  const isDarkTheme = event.theme?.mode === "dark";
  const primaryColor = event.theme?.primaryColor ?? "#ef5360";
  const primaryHover = event.theme?.primaryHover ?? "#ec3746";
  const btnTextColor = event.theme?.buttonTextColor ?? "#ffffff";
  const softBgColor = event.theme?.softBgColor ?? "#FFF0F1";
  const pageBgColor =
    event.theme?.pageBgColor ?? (isDarkTheme ? "#000000" : "#F6F6F6");
  const pageBgImage = event.theme?.pageBgImage;

  const themeVars: CSSProperties = {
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

  const formattedDateRange =
    event.dateRangeLabel ?? shortDateFormatter.format(new Date(event.startDate));
  const heroPrimaryLabel =
    event.status === "sold_out"
      ? "Sold Out"
      : mode === "registration"
        ? "Register"
        : "Get Ticket";

  const categoryPills = Array.from(
    new Set([event.zipeventCategory, ...event.tags].filter(Boolean))
  ) as string[];

  const lowerPanels = (
    <EventDetailInfoPanels
      event={event}
      mode={mode}
      coverSrc={coverSrc}
      onCoverError={() => {
        if (coverSrc !== fallbackHeroPoster) setCoverSrc(fallbackHeroPoster);
      }}
    />
  );

  return (
    <main style={themeVars} className="min-h-screen pb-28 transition-colors">
      {/* 1. Authentic Zipevent Hero Cover (#event-cover) */}
      <EventDetailHero
        event={event}
        mode={mode}
        heroRef={heroRef}
        posterSrc={posterSrc}
        coverSrc={coverSrc}
        onPosterError={() => {
          const next = event.fallbackImage || fallbackHeroPoster;
          if (posterSrc !== next) setPosterSrc(next);
          if (coverSrc !== next) setCoverSrc(next);
        }}
        onOpenLightbox={() => setLightboxOpen(true)}
        formattedDateRange={formattedDateRange}
        categoryPills={categoryPills}
        heroPrimaryLabel={heroPrimaryLabel}
        onScrollToElement={scrollToElement}
      />

      {/* 2. Zipevent Sticky Header Strip + White Sub-Navigation Bar */}
      <EventDetailSubnav
        event={event}
        scrolledPastHero={scrolledPastHero}
        subNavTab={subNavTab}
        onSubNavTabChange={setSubNavTab}
        calendarMenuOpen={calendarMenuOpen}
        onToggleCalendarMenu={() => setCalendarMenuOpen((v) => !v)}
        onCloseCalendarMenu={() => setCalendarMenuOpen(false)}
        favorite={favorite}
        onToggleFavorite={toggleFavorite}
        copied={copied}
        onShareEvent={shareEvent}
      />

      {/* 3. Main Content Body */}
      <div className="container mt-7">
        {subNavTab === "resale" && event.resaleEnabled ? (
          <ResaleMarketplacePanel event={event} />
        ) : mode === "showcase" ? (
          /* Format 4: Full-Width Showcase / Official Merchandise Layout (e.g. POLICE-IN-LOVE-MD) */
          <div className="space-y-6">{lowerPanels}</div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            {/* Left Column: Ticketing Format + Lower Zipevent Panels */}
            <div className="min-w-0 space-y-6">
              {mode === "registration" && (
                <FreeRegistrationLeftPanel
                  event={event}
                  quantities={quantities}
                  selectedAddons={selectedAddons}
                  onChangeQuantity={handleChangeQuantity}
                  onSelectSingleTicket={handleSelectSingleTicket}
                  onToggleAddon={handleToggleAddon}
                  appliedPromo={appliedPromo}
                  onApplyPromo={setAppliedPromo}
                />
              )}

              {mode === "tiered" && (
                <TieredTicketsLeftPanel
                  event={event}
                  quantities={quantities}
                  onChangeQuantity={handleChangeQuantity}
                  appliedPromo={appliedPromo}
                  onApplyPromo={setAppliedPromo}
                />
              )}

              {mode === "seating" && (
                <SeatingRoundsLeftPanel
                  event={event}
                  step={seatingStep}
                  onStepChange={setSeatingStep}
                  selectedRound={selectedRound}
                  onSelectRound={(round) => {
                    setSelectedRound(round);
                    setSelectedZoneSeats([]);
                  }}
                  activeZoneId={activeZoneId}
                  onSelectZone={setActiveZoneId}
                  selectedSeats={selectedZoneSeats}
                  onToggleSeat={handleToggleZoneSeat}
                  quantities={quantities}
                  onChangeQuantity={handleChangeQuantity}
                  onOpenMarketplace={() => {
                    setSubNavTab("resale");
                    window.scrollTo({ top: 380, behavior: "smooth" });
                  }}
                />
              )}

              {lowerPanels}
            </div>

            {/* Right Sticky Summary Column (.panel-booking-sum) */}
            <EventDetailBookingSidebar
              event={event}
              mode={mode}
              quantities={quantities}
              selectedAddons={selectedAddons}
              appliedPromo={appliedPromo}
              checkoutHref={checkoutHref}
              totalTickets={totalTickets}
              subtotal={subtotal}
              discountAmount={discountAmount}
              netAfterPromo={netAfterPromo}
              seatingStep={seatingStep}
              onSeatingStepChange={setSeatingStep}
              selectedRound={selectedRound}
              selectedZoneSeats={selectedZoneSeats}
              onRemoveZoneSeat={handleRemoveZoneSeat}
            />
          </div>
        )}

        {/* 4. Similar Events (#similar-events) — Full 5-card Zipevent Portrait Row */}
        <EventDetailRelatedSection related={related} />
      </div>

      {/* 5. Mobile Sticky Bottom Bar */}
      {subNavTab === "info" && mode !== "showcase" && (
        <EventDetailMobileBar
          event={event}
          mode={mode}
          seatingStep={seatingStep}
          onSeatingStepChange={setSeatingStep}
          selectedRound={selectedRound}
          totalTickets={totalTickets}
          appliedPromo={appliedPromo}
          currency={currency}
          payableGrandTotal={payableGrandTotal}
          checkoutHref={checkoutHref}
          onScrollToElement={scrollToElement}
        />
      )}

      {/* Full Poster Lightbox */}
      <EventPosterLightbox
        open={lightboxOpen}
        posterSrc={posterSrc}
        title={event.title}
        onClose={() => setLightboxOpen(false)}
      />
    </main>
  );
}
