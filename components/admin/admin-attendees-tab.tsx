"use client";

import { Search } from "lucide-react";
import { formatVietnamDateTime, type ManagedAttendeeDto } from "@/lib/catalog";

interface AdminAttendeesTabProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  bypassWindow: boolean;
  onBypassWindowChange: (value: boolean) => void;
  filteredAttendees: ManagedAttendeeDto[];
  pendingTicketIds: string[];
  onCheckIn: (attendee: ManagedAttendeeDto) => Promise<void>;
}

export function AdminAttendeesTab({
  searchQuery,
  onSearchQueryChange,
  bypassWindow,
  onBypassWindowChange,
  filteredAttendees,
  pendingTicketIds,
  onCheckIn,
}: AdminAttendeesTabProps) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="header-search flex-1 !bg-white">
          <Search size={16} className="text-slate-400" />
          <input
            aria-label="Tìm vé và người tham dự"
            placeholder="Tìm theo mã vé, tên khách, email, sự kiện..."
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
          />
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={bypassWindow}
            onChange={(e) => onBypassWindowChange(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-[#e7653c]"
          />
          <span>Cho phép check-in ngoài khung giờ phiên (Demo / Admin Override)</span>
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              {[
                "Mã vé",
                "Người tham dự",
                "Sự kiện / Phiên",
                "Loại vé / Ghế",
                "Trạng thái",
                "Check-in (DB)",
              ].map((h) => (
                <th key={h} className="pb-3 pr-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredAttendees.map((att) => {
              const isPending = pendingTicketIds.includes(att.ticketId);
              const isUsed = att.status === "Used" || Boolean(att.checkedInAtUtc);
              return (
                <tr key={att.ticketId} className="border-t border-slate-100">
                  <td className="py-3.5 pr-3 font-mono font-bold text-slate-900">
                    {att.ticketCode}
                  </td>
                  <td className="py-3.5 pr-3">
                    <div className="font-bold text-slate-900">{att.attendeeName}</div>
                    <div className="text-[11px] text-slate-500">{att.attendeeEmail}</div>
                  </td>
                  <td className="py-3.5 pr-3">
                    <div className="font-semibold text-slate-800">{att.eventTitle}</div>
                    <div className="text-[11px] text-slate-400">{att.sessionName}</div>
                  </td>
                  <td className="py-3.5 pr-3">
                    {att.ticketTypeName}
                    {att.seatLabel ? ` · Ghế ${att.seatLabel}` : ""}
                  </td>
                  <td className="py-3.5 pr-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        isUsed ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {att.status}
                    </span>
                  </td>
                  <td className="py-3.5">
                    {isUsed ? (
                      <span className="text-[11px] font-semibold text-emerald-700">
                        Đã check-in{" "}
                        {att.checkedInAtUtc
                          ? `(${formatVietnamDateTime(att.checkedInAtUtc)})`
                          : ""}
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => void onCheckIn(att)}
                        className="rounded-full bg-[#e7653c] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#d5562e] disabled:opacity-50"
                      >
                        {isPending ? "Đang xử lý..." : "Check in"}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredAttendees.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">
            Chưa có vé nào được phát hành trên hệ thống.
          </p>
        )}
      </div>
    </section>
  );
}
