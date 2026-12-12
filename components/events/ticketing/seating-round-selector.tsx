"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Minus,
  Plus,
} from "lucide-react";
import type { Event, EventRound, TicketType } from "@/lib/mock/events";
import { formatTicketMoney, stepBundleQuantity } from "./format-utils";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

interface SeatingRoundSelectorProps {
  rounds: EventRound[];
  selectedRound: EventRound;
  onSelectRound: (round: EventRound) => void;
}

export function SeatingRoundSelector({
  rounds,
  selectedRound,
  onSelectRound,
}: SeatingRoundSelectorProps) {
  const initialParts = selectedRound.date.split("-").map(Number);
  const [viewYear, setViewYear] = useState(initialParts[0] || 2026);
  const [viewMonth, setViewMonth] = useState((initialParts[1] || 11) - 1);

  const eventDatesSet = useMemo(() => new Set(rounds.map((r) => r.date)), [rounds]);
  const selectedDate = selectedRound.date;
  const roundsOnSelectedDate = useMemo(
    () => rounds.filter((r) => r.date === selectedDate),
    [rounds, selectedDate],
  );

  // Build 6-week (42 cell) calendar matrix matching Zipevent's inline calendar
  const calendarCells = useMemo(() => {
    const firstDayWeek = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const daysInPrevMonth = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate();

    const cells: Array<{
      day: number;
      iso: string;
      inCurrentMonth: boolean;
    }> = [];

    for (let i = firstDayWeek - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const pm = viewMonth === 0 ? 11 : viewMonth - 1;
      const py = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({
        day: d,
        iso: `${py}-${String(pm + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
        inCurrentMonth: false,
      });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        day: d,
        iso: `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(
          2,
          "0",
        )}`,
        inCurrentMonth: true,
      });
    }

    let nextDay = 1;
    while (cells.length < 42) {
      const nm = viewMonth === 11 ? 0 : viewMonth + 1;
      const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
      cells.push({
        day: nextDay,
        iso: `${ny}-${String(nm + 1).padStart(2, "0")}-${String(nextDay).padStart(
          2,
          "0",
        )}`,
        inCurrentMonth: false,
      });
      nextDay++;
    }
    return cells;
  }, [viewYear, viewMonth]);

  function shiftMonth(delta: -1 | 1) {
    const next = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(next.getUTCFullYear());
    setViewMonth(next.getUTCMonth());
  }

  function handleDateClick(iso: string) {
    const firstRound = rounds.find((r) => r.date === iso);
    if (firstRound) {
      onSelectRound(firstRound);
    }
  }

  return (
    <section className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-xs sm:p-8">
      <div className="grid gap-8 md:grid-cols-2">
        {/* Left: Select Date Inline Calendar */}
        <div>
          <h2 className="mb-6 text-center text-xl font-bold text-[#2B212B] sm:text-[22px]">
            Select Date
          </h2>

          <div className="mx-auto max-w-[300px]">
            {/* Month Header */}
            <div className="mb-4 flex items-center justify-between px-2">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => shiftMonth(-1)}
                className="grid h-7 w-7 place-items-center rounded-full text-gray-600 hover:bg-gray-100"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-bold text-[#2B212B] sm:text-sm">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </span>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => shiftMonth(1)}
                className="grid h-7 w-7 place-items-center rounded-full text-gray-600 hover:bg-gray-100"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 text-center text-xs font-bold text-[#2B212B]">
              {WEEKDAYS.map((day) => (
                <span key={day} className="py-1.5">
                  {day}
                </span>
              ))}
            </div>

            {/* Days Matrix */}
            <div className="mt-1 grid grid-cols-7 gap-y-1.5 text-center text-xs">
              {calendarCells.map((cell) => {
                const isEventDate = eventDatesSet.has(cell.iso);
                const isSelected = cell.iso === selectedDate;

                return (
                  <div key={cell.iso} className="flex items-center justify-center">
                    <button
                      type="button"
                      disabled={!isEventDate}
                      onClick={() => handleDateClick(cell.iso)}
                      className={`grid h-8 w-8 place-items-center rounded-full text-xs transition-all ${
                        isSelected
                          ? "bg-[var(--ev-primary)] font-bold text-white shadow-xs"
                          : isEventDate
                            ? "bg-[#FAC8CE] font-bold text-[#7A2029] hover:opacity-90"
                            : cell.inCurrentMonth
                              ? "cursor-default text-gray-600"
                              : "cursor-default text-gray-400/70"
                      }`}
                    >
                      {cell.day}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Calendar Legend */}
            <div className="mt-6 flex items-center justify-center gap-6 text-xs text-gray-600">
              <span className="inline-flex items-center gap-2">
                <i className="h-3.5 w-3.5 rounded-full bg-[var(--ev-primary)]" />
                <span>Selected Date</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <i className="h-3.5 w-3.5 rounded-full bg-[#FAC8CE]" />
                <span>Event Date</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Select Round Cards */}
        <div>
          <h2 className="mb-6 text-center text-xl font-bold text-[#2B212B] sm:text-[22px]">
            Select Round
          </h2>

          <div className="space-y-3">
            {roundsOnSelectedDate.map((round) => {
              const active = round.id === selectedRound.id;
              return (
                <button
                  key={round.id}
                  type="button"
                  onClick={() => onSelectRound(round)}
                  className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3.5 text-left transition-all ${
                    active
                      ? "border-[var(--ev-primary)] bg-[var(--ev-soft)]"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <span
                    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                      active
                        ? "bg-[var(--ev-primary)] text-white"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    <Clock size={12} strokeWidth={2.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-semibold leading-snug sm:text-[13.5px] ${
                        active ? "text-[var(--ev-primary)]" : "text-[#2B212B]"
                      }`}
                    >
                      {round.title}
                    </div>
                    <div className="mt-1 text-[11.5px] text-gray-500">
                      {round.startTime} - {round.endTime}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

interface TimeslotTicketsStepProps {
  event: Event;
  selectedRound: EventRound;
  currency: string;
  quantities: Record<string, number>;
  onStepChange: (next: "round" | "seats") => void;
  onChangeQuantity?: (ticket: TicketType, nextQty: number) => void;
}

export function TimeslotTicketsStep({
  event,
  selectedRound,
  currency,
  quantities,
  onStepChange,
  onChangeQuantity,
}: TimeslotTicketsStepProps) {
  return (
    <section className="rounded-xl border border-gray-200/80 bg-white p-5 shadow-xs sm:p-8">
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
            {formatShortDate(selectedRound.date)} · {selectedRound.startTime} -{" "}
            {selectedRound.endTime}
          </strong>
        </div>
      </div>

      <h2 className="mb-6 text-center text-xl font-bold text-[#2B212B] sm:text-[22px]">
        Select Ticket
      </h2>

      <div className="space-y-4">
        {event.ticketTypes.map((ticket) => {
          const available = ticket.availableQuantity ?? ticket.quantity - ticket.sold;
          const minOrder = ticket.minPerOrder ?? 1;
          const maxAllowed = Math.min(ticket.maxPerOrder || 6, Math.max(0, available));
          const qty = quantities[ticket.id] ?? 0;

          return (
            <div
              key={ticket.id}
              className={`rounded-xl border p-5 transition-all sm:p-6 ${
                qty > 0
                  ? "border-[var(--ev-primary)] bg-white"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-[#2B212B] sm:text-[16.5px]">
                    {ticket.name}
                  </h3>
                  {ticket.description && (
                    <p className="mt-1 text-xs text-gray-500">{ticket.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-[var(--ev-primary)] sm:text-[15.5px]">
                    {formatTicketMoney(ticket.price, ticket.currency || currency)}
                  </span>

                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Decrease ${ticket.name}`}
                      disabled={qty <= 0}
                      onClick={() =>
                        onChangeQuantity?.(
                          ticket,
                          stepBundleQuantity(qty, -1, minOrder, maxAllowed),
                        )
                      }
                      className={`grid h-9 w-9 place-items-center rounded-md transition-colors ${
                        qty > 0
                          ? "bg-[var(--ev-primary)] text-[var(--ev-btn-text)] hover:opacity-90"
                          : "cursor-not-allowed bg-[#F3F4F6] text-gray-500"
                      }`}
                    >
                      <Minus size={15} strokeWidth={2.5} />
                    </button>

                    <span className="grid h-9 min-w-[46px] place-items-center rounded-md bg-[#F6F6F6] px-2 text-sm font-bold text-[var(--ev-primary)]">
                      {qty}
                    </span>

                    <button
                      type="button"
                      aria-label={`Increase ${ticket.name}`}
                      disabled={qty >= maxAllowed}
                      onClick={() =>
                        onChangeQuantity?.(
                          ticket,
                          stepBundleQuantity(qty, 1, minOrder, maxAllowed),
                        )
                      }
                      className="grid h-9 w-9 place-items-center rounded-md bg-[var(--ev-primary)] text-[var(--ev-btn-text)] transition-opacity hover:opacity-90 disabled:opacity-40"
                    >
                      <Plus size={15} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              </div>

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
            </div>
          );
        })}
      </div>
    </section>
  );
}
