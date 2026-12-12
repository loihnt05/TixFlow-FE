"use client";

import Link from "next/link";
import { CheckCircle2, Download, Search } from "lucide-react";
import {
  formatVietnamDateTime,
  formatVndCurrency,
  VIETNAM_TIME_ZONE,
  type ManagedAttendeeDto,
  type ManagedEvent,
} from "@/lib/catalog";
import {
  downloadAttendeesCsv,
  type CheckInFeedback,
  type CheckInParams,
  type OrganizerSessionOption,
} from "./organizer-helpers";
import { OrganizerCheckInForm } from "./organizer-checkin-form";
import { OrderStatusBadge, TicketStatusBadge } from "./organizer-shared";

interface OrganizerAttendeesSectionProps {
  eventSlug?: string;
  activeEvent?: ManagedEvent;
  events: ManagedEvent[];
  allSessions: OrganizerSessionOption[];
  filteredAttendees: ManagedAttendeeDto[];
  selectedEventFilter: string;
  onSelectedEventFilterChange: (value: string) => void;
  attendeeSearch: string;
  onAttendeeSearchChange: (value: string) => void;
  pendingTicketIds: string[];
  checkInFeedback: CheckInFeedback | null;
  onCheckInFeedbackChange: (feedback: CheckInFeedback | null) => void;
  manualSessionId: string;
  onManualSessionIdChange: (value: string) => void;
  manualCodeOrQr: string;
  onManualCodeOrQrChange: (value: string) => void;
  manualReason: string;
  onManualReasonChange: (value: string) => void;
  bypassWindow: boolean;
  onBypassWindowChange: (value: boolean) => void;
  manualSubmitting: boolean;
  onManualSubmittingChange: (value: boolean) => void;
  onPerformCheckIn: (params: CheckInParams) => Promise<void>;
}

export function OrganizerAttendeesSection({
  eventSlug,
  activeEvent,
  events,
  allSessions,
  filteredAttendees,
  selectedEventFilter,
  onSelectedEventFilterChange,
  attendeeSearch,
  onAttendeeSearchChange,
  pendingTicketIds,
  checkInFeedback,
  onCheckInFeedbackChange,
  manualSessionId,
  onManualSessionIdChange,
  manualCodeOrQr,
  onManualCodeOrQrChange,
  manualReason,
  onManualReasonChange,
  bypassWindow,
  onBypassWindowChange,
  manualSubmitting,
  onManualSubmittingChange,
  onPerformCheckIn,
}: OrganizerAttendeesSectionProps) {
  return (
    <div className="space-y-5">
      {eventSlug && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#e7653c]">
              Danh sách người tham dự theo sự kiện
            </div>
            <div className="mt-1 text-base font-extrabold text-slate-900">
              {activeEvent ? activeEvent.title : eventSlug}
            </div>
            {activeEvent && (
              <div className="mt-0.5 text-xs text-slate-500">
                {activeEvent.venue.name} ({activeEvent.venue.city}) · Khởi chiếu:{" "}
                {formatVietnamDateTime(activeEvent.startDate)} ({VIETNAM_TIME_ZONE})
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/organizer/attendees"
              className="rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Xem tất cả sự kiện
            </Link>
            {activeEvent && (
              <Link
                href={`/events/${activeEvent.slug}`}
                className="rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white"
              >
                Trang công khai →
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Manual / Scanner Check-in Form (APP-22) */}
      <OrganizerCheckInForm
        allSessions={allSessions}
        checkInFeedback={checkInFeedback}
        onCheckInFeedbackChange={onCheckInFeedbackChange}
        manualSessionId={manualSessionId}
        onManualSessionIdChange={onManualSessionIdChange}
        manualCodeOrQr={manualCodeOrQr}
        onManualCodeOrQrChange={onManualCodeOrQrChange}
        manualReason={manualReason}
        onManualReasonChange={onManualReasonChange}
        bypassWindow={bypassWindow}
        onBypassWindowChange={onBypassWindowChange}
        manualSubmitting={manualSubmitting}
        onManualSubmittingChange={onManualSubmittingChange}
        onPerformCheckIn={onPerformCheckIn}
      />

      {/* Attendees Table */}
      <section className="rounded-2xl border border-slate-100 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <label className="header-search min-w-[220px] flex-1 !bg-white">
              <Search size={16} className="text-slate-400" />
              <input
                aria-label="Tìm người tham dự"
                placeholder="Tìm theo tên, email, mã vé, mã đơn..."
                value={attendeeSearch}
                onChange={(e) => onAttendeeSearchChange(e.target.value)}
              />
            </label>
            {!eventSlug && (
              <select
                aria-label="Lọc người tham dự theo sự kiện"
                value={selectedEventFilter}
                onChange={(e) => onSelectedEventFilterChange(e.target.value)}
                className="h-10 rounded-full border border-slate-200 bg-white px-4 text-xs"
              >
                <option value="all">Tất cả sự kiện ({events.length})</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.slug}>
                    {ev.title}
                  </option>
                ))}
              </select>
            )}
          </div>
          <button
            type="button"
            onClick={() => downloadAttendeesCsv(filteredAttendees)}
            className="button-outline !min-h-9 !px-3"
          >
            <Download size={14} />
            Export CSV ({filteredAttendees.length})
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                {[
                  "Người tham dự",
                  "Sự kiện / Phiên",
                  "Mã vé / Loại vé",
                  "Mã đơn",
                  "Trạng thái vé",
                  "Check-in (DB)",
                ].map((cell) => (
                  <th key={cell} className="pb-3 pr-3">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredAttendees.map((attendee) => {
                const isPending = pendingTicketIds.includes(attendee.ticketId);
                const isUsed = attendee.status === "Used" || Boolean(attendee.checkedInAtUtc);
                const canCheckIn =
                  attendee.status === "Issued" && attendee.orderStatus === "Paid";

                return (
                  <tr key={attendee.ticketId} className="border-t border-slate-100">
                    <td className="py-3.5 pr-3">
                      <div className="font-bold text-slate-900">{attendee.attendeeName}</div>
                      <div className="text-[11px] text-slate-500">
                        {attendee.attendeeEmail}
                        {attendee.attendeePhone ? ` · ${attendee.attendeePhone}` : ""}
                      </div>
                    </td>
                    <td className="py-3.5 pr-3">
                      <div className="font-semibold text-slate-800">{attendee.eventTitle}</div>
                      <div className="text-[11px] text-slate-400">
                        {attendee.sessionName} · {formatVietnamDateTime(attendee.sessionStartsAtUtc)}
                      </div>
                    </td>
                    <td className="py-3.5 pr-3">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-900">
                        {attendee.ticketCode}
                      </span>
                      <div className="mt-1 text-[11px] text-slate-500">
                        {attendee.ticketTypeName}
                        {attendee.seatLabel ? ` · Ghế ${attendee.seatLabel}` : ""} ·{" "}
                        {formatVndCurrency(attendee.unitPrice, attendee.currency)}
                      </div>
                    </td>
                    <td className="py-3.5 pr-3">
                      <div className="font-mono font-semibold text-slate-800">
                        {attendee.orderNumber}
                      </div>
                      <div className="mt-0.5">
                        <OrderStatusBadge status={attendee.orderStatus} />
                      </div>
                    </td>
                    <td className="py-3.5 pr-3">
                      <TicketStatusBadge status={attendee.status} />
                    </td>
                    <td className="py-3.5">
                      {isUsed ? (
                        <div className="flex flex-col items-start gap-1">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                            <CheckCircle2 size={12} />
                            Đã check-in
                          </span>
                          {attendee.checkedInAtUtc && (
                            <span className="text-[10px] text-slate-400">
                              {formatVietnamDateTime(attendee.checkedInAtUtc)}
                            </span>
                          )}
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              void onPerformCheckIn({
                                ticketId: attendee.ticketId,
                                eventSessionId: attendee.eventSessionId,
                                ticketCode: attendee.ticketCode,
                                reason: manualReason || "Kiểm tra chống quét lặp",
                                bypassWindow,
                              })
                            }
                            className="text-[10px] font-semibold text-slate-400 underline hover:text-slate-600 disabled:opacity-50"
                          >
                            {isPending ? "Đang gửi..." : "Kiểm thử quét lặp"}
                          </button>
                        </div>
                      ) : canCheckIn ? (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            void onPerformCheckIn({
                              ticketId: attendee.ticketId,
                              eventSessionId: attendee.eventSessionId,
                              ticketCode: attendee.ticketCode,
                              reason: manualReason || "Organizer dashboard check-in",
                              bypassWindow,
                            })
                          }
                          className="rounded-full bg-[#e7653c] px-3 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-[#d5562e] disabled:opacity-50"
                        >
                          {isPending ? "Đang xử lý..." : "Check in"}
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Không khả dụng</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredAttendees.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-500">
              Chưa có vé/người tham dự nào được phát hành cho bộ lọc này.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
