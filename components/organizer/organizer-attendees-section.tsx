"use client";

import Link from "next/link";
import { AlertCircle, CheckCircle2, Download, QrCode, Search } from "lucide-react";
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
      <section className="rounded-2xl border border-slate-100 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-50 text-[#e7653c]">
              <QrCode size={18} />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Trạm Check-in Vé & QR (Thời gian thực qua API)
              </h2>
              <p className="text-[11px] text-slate-500">
                Gửi trực tiếp tới <code className="rounded bg-slate-100 px-1 py-0.5">POST /api/v1/check-ins</code> kèm{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5">Idempotency-Key</code> và lưu Audit Log.
              </p>
            </div>
          </div>
        </div>

        <form
          className="mt-4 grid gap-3 md:grid-cols-[1.2fr_1.2fr_1fr_auto]"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!manualSessionId) {
              onCheckInFeedbackChange({
                type: "error",
                message: "Vui lòng chọn phiên sự kiện (Session) cần check-in.",
              });
              return;
            }
            const rawInput = manualCodeOrQr.trim();
            if (!rawInput) {
              onCheckInFeedbackChange({
                type: "error",
                message: "Vui lòng nhập Mã vé (Ticket Code) hoặc chuỗi QR Token (tf1_...).",
              });
              return;
            }
            onManualSubmittingChange(true);
            try {
              const isQrToken = rawInput.startsWith("tf1_");
              await onPerformCheckIn({
                eventSessionId: manualSessionId,
                qrToken: isQrToken ? rawInput : undefined,
                ticketCode: isQrToken ? undefined : rawInput,
                reason: manualReason,
                bypassWindow,
              });
              onManualCodeOrQrChange("");
            } finally {
              onManualSubmittingChange(false);
            }
          }}
        >
          <label className="text-xs font-semibold text-slate-700">
            Phiên sự kiện (Session)
            <select
              value={manualSessionId}
              onChange={(e) => onManualSessionIdChange(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-normal"
            >
              <option value="">-- Chọn phiên sự kiện --</option>
              {allSessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.eventTitle} — {s.sessionName} ({formatVietnamDateTime(s.startsAtUtc)})
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs font-semibold text-slate-700">
            Mã vé (Ticket Code) hoặc QR Token
            <input
              value={manualCodeOrQr}
              onChange={(e) => onManualCodeOrQrChange(e.target.value)}
              placeholder="VD: TF-... hoặc tf1_..."
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 font-mono text-xs font-normal"
            />
          </label>

          <label className="text-xs font-semibold text-slate-700">
            Ghi chú / Lý do xác thực
            <input
              value={manualReason}
              onChange={(e) => onManualReasonChange(e.target.value)}
              placeholder="Lý do check-in..."
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal"
            />
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={manualSubmitting}
              className="button-primary !h-10 !px-5 !text-xs disabled:opacity-60"
            >
              {manualSubmitting ? "Đang xác thực..." : "Check-in ngay"}
            </button>
          </div>
        </form>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={bypassWindow}
              onChange={(e) => onBypassWindowChange(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#e7653c]"
            />
            <span>
              Cho phép check-in thủ công ngoài khung giờ phiên (<code className="text-[11px]">-60 phút → kết thúc</code>) để phục vụ demo / hỗ trợ khách sớm
            </span>
          </label>
        </div>

        {checkInFeedback && (
          <div
            role="status"
            className={`mt-3 flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
              checkInFeedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : checkInFeedback.type === "warning"
                  ? "border-amber-200 bg-amber-50 text-amber-900"
                  : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {checkInFeedback.type === "success" ? (
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle size={16} className="mt-0.5 shrink-0 text-current" />
            )}
            <div className="flex-1">
              {checkInFeedback.code && (
                <span className="mr-2 rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] font-bold">
                  {checkInFeedback.code}
                </span>
              )}
              <span>{checkInFeedback.message}</span>
            </div>
          </div>
        )}
      </section>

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
