"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Armchair,
  CalendarDays,
  Compass,
  MapPin,
  QrCode,
  RefreshCw,
  Ticket,
} from "lucide-react";
import { useAccount } from "@/components/account/account-context";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "./account-section-header";

export function AccountTicketsSection() {
  const {
    tickets,
    ticketsLoading,
    ticketsError,
    ordersById,
    refreshTickets,
    openTicketQr,
  } = useAccount();
  const [ticketFilter, setTicketFilter] = useState<"all" | "upcoming" | "past">("all");

  const validTickets = tickets.filter((ticket) => ticket.status !== "cancelled");
  const upcomingCount = validTickets.filter((ticket) => ticket.status === "upcoming").length;
  const pastCount = validTickets.filter((ticket) => ticket.status === "past").length;

  const filteredTickets = validTickets.filter((ticket) => {
    if (ticketFilter === "upcoming") return ticket.status === "upcoming";
    if (ticketFilter === "past") return ticket.status === "past";
    return true;
  });

  return (
    <div>
      <SectionHeader
        title="My Tickets"
        description="Access your issued digital tickets and encrypted check-in QR codes"
        action={
          <button
            type="button"
            onClick={() => void refreshTickets()}
            disabled={ticketsLoading}
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:border-[#ef5360] hover:text-[#ef5360] disabled:opacity-60"
          >
            <RefreshCw size={13} className={ticketsLoading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        }
      />

      {ticketsError && (
        <p className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700" role="alert">
          {ticketsError}
        </p>
      )}

      <div className="mt-6 space-y-6">
        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 pb-3">
          {[
            { id: "all", label: `All Tickets (${validTickets.length})` },
            { id: "upcoming", label: `Upcoming (${upcomingCount})` },
            { id: "past", label: `Past Events (${pastCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTicketFilter(tab.id as "all" | "upcoming" | "past")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                ticketFilter === tab.id
                  ? "bg-[#ef5360] text-white shadow-2xs"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Loading / Ticket Cards / Empty State */}
        {ticketsLoading && tickets.length === 0 ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }, (_, idx) => (
              <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
            ))}
          </div>
        ) : filteredTickets.length > 0 ? (
          <div className="space-y-4">
            {filteredTickets.map((ticket) => {
              const orderLabel =
                ordersById.get(ticket.orderId)?.orderNumber ??
                ticket.orderNumber ??
                ticket.orderId.slice(0, 8).toUpperCase();

              return (
                <div
                  key={ticket.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs transition-all hover:border-[#ef5360]/30 hover:shadow-xs sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          ticket.status === "upcoming"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {ticket.status === "upcoming" ? "Upcoming" : "Past"}
                      </span>
                      {ticket.checkedIn && (
                        <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold text-sky-700">
                          Checked in
                        </span>
                      )}
                      <span className="font-mono text-[11px] font-bold text-gray-400">
                        Order #{orderLabel}
                      </span>
                    </div>

                    <Link
                      href={`/events/${ticket.eventSlug}`}
                      className="mt-2 block text-base font-bold text-[#2B212B] transition-colors hover:text-[#ef5360]"
                    >
                      {ticket.eventTitle}
                    </Link>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <CalendarDays size={13} className="text-[#ef5360]" />
                        {new Date(ticket.eventDate).toLocaleDateString("en-GB", {
                          timeZone: "Asia/Ho_Chi_Minh",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      {ticket.venue && (
                        <span className="flex items-center gap-1">
                          <MapPin size={13} className="text-[#ef5360]" />
                          {ticket.venue}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Ticket size={13} className="text-[#ef5360]" />
                        {ticket.ticketType}
                      </span>
                      {ticket.seatLabel && (
                        <span className="flex items-center gap-1 font-semibold text-[#2B212B]">
                          <Armchair size={13} className="text-[#ef5360]" />
                          Seat {ticket.seatLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 border-t border-gray-50 pt-3 sm:border-0 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => openTicketQr(ticket)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#ef5360] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#ec3746] active:scale-95"
                    >
                      <QrCode size={14} />
                      <span>View e-Ticket</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-200 px-6 py-12 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#FFEFF0] text-[#ef5360]">
              <Ticket size={20} />
            </span>
            <p className="mt-3 text-sm font-bold text-[#2B212B]">
              {validTickets.length === 0 ? "No tickets issued yet" : "No tickets in this filter"}
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs text-gray-500">
              {validTickets.length === 0
                ? "Database seed initializes event catalog inventory only. Book an event and complete mock payment to issue real encrypted QR e-tickets to your account."
                : "Switch to another tab above to see the rest of your tickets."}
            </p>
            {validTickets.length === 0 && (
              <Link
                href="/events"
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#ef5360] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#ec3746]"
              >
                <Compass size={14} />
                <span>Browse Events</span>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
