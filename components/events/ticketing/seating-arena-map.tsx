"use client";

import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import type { Event, EventRound, EventZone } from "@/lib/mock/events";
import { formatTicketMoney } from "./format-utils";

export interface SelectedZoneSeat {
  key: string; // e.g. "A2:A-06"
  zoneId: string;
  zoneName: string;
  seatLabel: string;
  seatId?: string;
  ticketTypeId: string;
  price: number;
  currency: string;
}

interface SeatingArenaMapProps {
  event: Event;
  selectedRound: EventRound;
  formattedRoundDate: string;
  zones: EventZone[];
  activeZoneId: string;
  selectedSeats: SelectedZoneSeat[];
  onStepChange: (next: "round" | "seats") => void;
  onSelectZone: (zoneId: string) => void;
  onToggleSeat: (seat: SelectedZoneSeat, maxPerOrder: number) => void;
}

export function SeatingArenaMap({
  event,
  selectedRound,
  formattedRoundDate,
  zones,
  activeZoneId,
  selectedSeats,
  onStepChange,
  onSelectZone,
  onToggleSeat,
}: SeatingArenaMapProps) {
  const activeZone = zones.find((z) => z.id === activeZoneId) ?? zones[0];

  const hasClassicArenaLayout = useMemo(() => {
    const ids = new Set(zones.map((z) => z.id));
    return ids.has("A1") && ids.has("A6") && ids.has("B1") && ids.has("C1");
  }, [zones]);

  const maxSeatsAllowed = useMemo(() => {
    const ticket = event.ticketTypes.find((t) => t.id === activeZone?.ticketTypeId);
    return ticket?.maxPerOrder ?? 4;
  }, [event.ticketTypes, activeZone]);

  const backendSeatsForZone = useMemo(() => {
    const ticket = event.ticketTypes.find((t) => t.id === activeZone?.ticketTypeId);
    if (ticket?.seats && ticket.seats.length > 0) {
      return ticket.seats;
    }
    return null;
  }, [event.ticketTypes, activeZone]);

  const renderZoneButton = (zone: EventZone, extraClass = "") => {
    const isActive = activeZone?.id === zone.id;
    const selectedCountInZone = selectedSeats.filter((s) => s.zoneId === zone.id).length;
    return (
      <button
        key={zone.id}
        type="button"
        onClick={() => onSelectZone(zone.id)}
        style={{
          backgroundColor: isActive ? zone.color : `${zone.color}28`,
          borderColor: zone.color,
        }}
        className={`relative flex flex-col items-center justify-center rounded-xl border-2 px-2 py-3 text-center transition-all hover:scale-[1.02] ${
          isActive
            ? "text-[#111111] shadow-md ring-2 ring-[#111111]/30 ring-offset-2"
            : "text-[#2B212B]"
        } ${extraClass}`}
      >
        <span className="text-xs font-extrabold sm:text-sm">{zone.id}</span>
        <span className="mt-0.5 text-[10px] font-semibold opacity-80">
          {formatTicketMoney(zone.price, zone.currency)}
        </span>
        {selectedCountInZone > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#111111] text-[10px] font-bold text-white">
            {selectedCountInZone}
          </span>
        )}
      </button>
    );
  };

  return (
    <section className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-xs sm:p-8">
      {/* Step Navigation Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <button
          type="button"
          onClick={() => onStepChange("round")}
          className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3.5 py-1.5 text-xs font-bold text-[#2B212B] transition-colors hover:border-[var(--ev-primary)] hover:text-[var(--ev-primary)]"
        >
          <ArrowLeft size={14} />
          <span>Change Date / Round</span>
        </button>

        <div className="text-xs font-semibold text-gray-600">
          Show Time:{" "}
          <strong className="text-[#2B212B]">
            {formattedRoundDate} · {selectedRound.startTime} - {selectedRound.endTime}
          </strong>
        </div>
      </div>

      <h2 className="text-center text-xl font-bold text-[#2B212B] sm:text-[22px]">
        Select Zone &amp; Seat
      </h2>
      <p className="mt-1 text-center text-xs text-gray-500">
        Click a zone on the arena map below, then pick up to {maxSeatsAllowed} seats
      </p>

      {/* Interactive Arena Stage & Zone Map */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-[#141417] p-4 text-white sm:p-6">
        {/* Stage Banner + Extended Catwalk */}
        <div className="mx-auto max-w-md text-center">
          <div className="rounded-t-2xl bg-gradient-to-r from-zinc-700 via-zinc-500 to-zinc-700 py-2.5 text-xs font-black tracking-[0.28em] text-white shadow-inner">
            MAIN STAGE
          </div>
          <div className="mx-auto h-5 w-24 rounded-b-lg bg-zinc-600/80 text-[9px] font-bold leading-5 tracking-widest text-zinc-200">
            WALKWAY
          </div>
        </div>

        {hasClassicArenaLayout ? (
          <div className="mt-5 space-y-3">
            {/* Row A: A1 A2 A3 | Walkway | A4 A5 A6 */}
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {["A1", "A2", "A3", "A4", "A5", "A6"].map((id) => {
                const z = zones.find((item) => item.id === id);
                return z ? renderZoneButton(z, "!bg-opacity-95 text-white") : null;
              })}
            </div>

            {/* Row B: B1 | FOH Booth | B2 */}
            <div className="grid grid-cols-3 items-stretch gap-2">
              {zones.find((z) => z.id === "B1") &&
                renderZoneButton(zones.find((z) => z.id === "B1")!, "text-white")}
              <div className="flex items-center justify-center rounded-xl border border-dashed border-zinc-600 bg-zinc-800/80 px-2 py-3 text-[11px] font-bold tracking-wider text-zinc-400">
                FOH CONTROL
              </div>
              {zones.find((z) => z.id === "B2") &&
                renderZoneButton(zones.find((z) => z.id === "B2")!, "text-white")}
            </div>

            {/* Row C: C1 C2 C3 C4 C5 */}
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {["C1", "C2", "C3", "C4", "C5"].map((id) => {
                const z = zones.find((item) => item.id === id);
                return z ? renderZoneButton(z, "text-white") : null;
              })}
            </div>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {zones.map((z) => renderZoneButton(z, "text-white"))}
          </div>
        )}
      </div>

      {/* Seat Picker Grid for Active Zone */}
      {activeZone && (
        <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50/70 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span
                style={{ backgroundColor: activeZone.color }}
                className="inline-flex h-7 items-center rounded-lg px-2.5 text-xs font-extrabold text-[#111111]"
              >
                {activeZone.name}
              </span>
              <span className="text-xs font-bold text-[#2B212B] sm:text-sm">
                {activeZone.tierLabel}
              </span>
            </div>
            <span className="text-xs font-bold text-[var(--ev-primary)] sm:text-sm">
              {formatTicketMoney(activeZone.price, activeZone.currency)} / seat
            </span>
          </div>

          {/* Seat Legend */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-4 text-[11px] font-medium text-gray-600">
            <span className="inline-flex items-center gap-1.5">
              <i className="h-3.5 w-3.5 rounded border border-emerald-400 bg-white" />
              Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-3.5 w-3.5 rounded bg-[var(--ev-primary)]" />
              Selected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-3.5 w-3.5 rounded bg-amber-200" />
              Held
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-3.5 w-3.5 rounded bg-gray-300" />
              Sold
            </span>
          </div>

          {/* Seat Matrix */}
          <div className="mt-5 overflow-x-auto pb-2">
            {backendSeatsForZone ? (
              <div className="grid min-w-[320px] grid-cols-6 gap-2 sm:grid-cols-8">
                {backendSeatsForZone.map((s) => {
                  const label = `${s.rowLabel}-${s.seatNumber}`;
                  const key = `${activeZone.id}:${label}`;
                  const isSelected = selectedSeats.some((item) => item.key === key);
                  const isAvailable = s.status === "Available";
                  const isHeld = s.status === "Held";

                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() =>
                        onToggleSeat(
                          {
                            key,
                            zoneId: activeZone.id,
                            zoneName: activeZone.name,
                            seatLabel: label,
                            seatId: s.id,
                            ticketTypeId: activeZone.ticketTypeId,
                            price: activeZone.price,
                            currency: activeZone.currency,
                          },
                          maxSeatsAllowed,
                        )
                      }
                      className={`h-8 rounded-md border text-[11px] font-bold transition-all ${
                        isSelected
                          ? "border-[var(--ev-primary)] bg-[var(--ev-primary)] text-white shadow-xs"
                          : isAvailable
                            ? "border-emerald-300 bg-white text-[#2B212B] hover:border-[var(--ev-primary)]"
                            : isHeld
                              ? "cursor-not-allowed border-amber-200 bg-amber-100 text-amber-700"
                              : "cursor-not-allowed border-gray-200 bg-gray-200 text-gray-400"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mx-auto min-w-[420px] max-w-xl space-y-2">
                {activeZone.rows.map((row) => (
                  <div key={row} className="flex items-center justify-center gap-1.5">
                    <span className="w-5 text-right text-[11px] font-bold text-gray-500">
                      {row}
                    </span>
                    <div className="flex flex-1 justify-center gap-1.5">
                      {Array.from({ length: activeZone.seatsPerRow }, (_, idx) => {
                        const num = idx + 1;
                        const rawCode = `${row}-${num}`;
                        const displayLabel = `${row}-${String(num).padStart(2, "0")}`;
                        const key = `${activeZone.id}:${displayLabel}`;
                        const isSold = activeZone.soldSeats?.includes(rawCode);
                        const isHeld = activeZone.heldSeats?.includes(rawCode);
                        const isSelected = selectedSeats.some((s) => s.key === key);
                        const disabled = Boolean(isSold || isHeld);

                        return (
                          <button
                            key={key}
                            type="button"
                            disabled={disabled}
                            aria-label={`Zone ${activeZone.id} Seat ${displayLabel}`}
                            onClick={() =>
                              onToggleSeat(
                                {
                                  key,
                                  zoneId: activeZone.id,
                                  zoneName: activeZone.name,
                                  seatLabel: displayLabel,
                                  ticketTypeId: activeZone.ticketTypeId,
                                  price: activeZone.price,
                                  currency: activeZone.currency,
                                },
                                maxSeatsAllowed,
                              )
                            }
                            className={`h-8 w-9 rounded-md border text-[10px] font-bold transition-all ${
                              isSelected
                                ? "scale-105 border-[var(--ev-primary)] bg-[var(--ev-primary)] text-white shadow-xs"
                                : isSold
                                  ? "cursor-not-allowed border-gray-200 bg-gray-200 text-gray-400 line-through"
                                  : isHeld
                                    ? "cursor-not-allowed border-amber-200 bg-amber-100 text-amber-700"
                                    : "border-emerald-300 bg-white text-[#2B212B] hover:border-[var(--ev-primary)] hover:bg-amber-50/40"
                            }`}
                          >
                            {displayLabel}
                          </button>
                        );
                      })}
                    </div>
                    <span className="w-5 text-left text-[11px] font-bold text-gray-500">
                      {row}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
