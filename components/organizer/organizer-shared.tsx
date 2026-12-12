"use client";

import Link from "next/link";
import { Clock } from "lucide-react";
import { TableSkeleton } from "@/components/states/skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatVietnamDateTime,
  formatVndCurrency,
  type DailySalesPointDto,
  type EventSalesSummaryDto,
  type ManagedEvent,
} from "@/lib/catalog";
import type { OrganizerEventAction } from "./organizer-helpers";

export function OrderStatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  if (normalized === "paid") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
        Paid
      </span>
    );
  }
  if (normalized === "pendingpayment") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
        <Clock size={11} />
        Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700">
      {status}
    </span>
  );
}

export function TicketStatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  if (normalized === "used") {
    return (
      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
        Used
      </span>
    );
  }
  if (normalized === "issued") {
    return (
      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700">
        Issued
      </span>
    );
  }
  return (
    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
      {status}
    </span>
  );
}

export function OrganizerContentSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-5">
      <span className="sr-only">Loading organizer data</span>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-2xl border border-slate-100 bg-white p-4"
          >
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-100 bg-white p-5">
        <TableSkeleton rows={5} columns={5} />
      </div>
    </div>
  );
}

export function SalesChart({ series }: { series: DailySalesPointDto[] }) {
  const points = series.slice(-30);
  const maxRevenue = Math.max(...points.map((p) => p.paidRevenue), 0);
  const maxTickets = Math.max(...points.map((p) => p.ticketsSold), 0);

  if (points.length === 0) {
    return (
      <div className="mt-6 flex h-44 items-center justify-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
        Không có dữ liệu chuỗi thời gian trong khoảng đã chọn.
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="flex h-44 items-end gap-1.5 border-b border-l border-slate-100 px-2 pt-4">
        {points.map((point) => {
          const ratio =
            maxRevenue > 0
              ? (point.paidRevenue / maxRevenue) * 100
              : maxTickets > 0
                ? (point.ticketsSold / maxTickets) * 100
                : 0;
          const barHeight = point.ticketsSold > 0 || point.paidRevenue > 0 ? Math.max(12, ratio) : 4;
          return (
            <div
              key={point.date}
              title={`${point.date}: ${point.ticketsSold} vé Paid · ${formatVndCurrency(
                point.paidRevenue,
              )} (${point.paidOrdersCount} đơn Paid, ${point.cancelledOrdersCount} đơn hủy/hết hạn)`}
              className="group relative flex h-full flex-1 flex-col items-center justify-end"
            >
              <div
                className={`w-full rounded-t-md transition-colors ${
                  point.ticketsSold > 0 || point.paidRevenue > 0
                    ? "bg-[#f36b3f] group-hover:bg-[#d95327]"
                    : "bg-slate-100 group-hover:bg-slate-200"
                }`}
                style={{ height: `${barHeight}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between px-2 text-[10px] text-slate-400">
        <span>{points[0]?.label}</span>
        {points.length > 2 && <span>{points[Math.floor(points.length / 2)]?.label}</span>}
        <span>{points[points.length - 1]?.label}</span>
      </div>
    </div>
  );
}

export function EventRows({
  events,
  breakdownMap,
  actions = false,
  onAction,
}: {
  events: ManagedEvent[];
  breakdownMap: Map<string, EventSalesSummaryDto>;
  actions?: boolean;
  onAction?: (action: OrganizerEventAction, event: ManagedEvent) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-xs">
        <thead className="text-[10px] uppercase tracking-wider text-slate-400">
          <tr>
            {[
              "Sự kiện",
              "Trạng thái",
              "Ngày diễn ra (GMT+7)",
              "Vé đã bán (Paid / Sức chứa)",
              "Doanh thu (Paid)",
              "Người tham dự",
              ...(actions ? ["Thao tác"] : []),
            ].map((head) => (
              <th key={head} className="pb-3 pr-3">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {events.map((event) => {
            const summary = breakdownMap.get(event.id);
            const paidTickets = summary?.ticketsSold ?? 0;
            const capacity =
              summary?.capacity ??
              event.ticketTypes.reduce((sum, t) => sum + (t.quantity || 0), 0);
            const paidRevenue = summary?.paidRevenue ?? 0;
            const checkedIn = summary?.checkedInCount ?? 0;
            const issued = summary?.issuedTicketsCount ?? 0;

            return (
              <tr key={event.id} className="border-t border-slate-100">
                <td className="py-3.5 pr-3">
                  <Link
                    href={`/events/${event.slug}`}
                    className="font-bold text-slate-900 hover:text-[#e7653c]"
                  >
                    {event.title}
                  </Link>
                  <div className="mt-0.5 text-[10px] text-slate-400">{event.venue.city}</div>
                </td>
                <td className="py-3.5 pr-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${
                      event.status === "published"
                        ? "bg-emerald-50 text-emerald-700"
                        : event.status === "draft"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {event.status.replace("_", " ")}
                  </span>
                </td>
                <td className="py-3.5 pr-3 text-slate-500">
                  {formatVietnamDateTime(event.startDate)}
                </td>
                <td className="py-3.5 pr-3">
                  <span className="font-bold text-slate-900">
                    {paidTickets.toLocaleString("vi-VN")}
                  </span>{" "}
                  <span className="text-slate-400">
                    / {capacity.toLocaleString("vi-VN")}
                  </span>
                </td>
                <td className="py-3.5 pr-3 font-bold text-slate-900">
                  {formatVndCurrency(paidRevenue)}
                </td>
                <td className="py-3.5 pr-3">
                  <Link
                    href={`/organizer/events/${event.slug}/attendees`}
                    className="inline-flex items-center gap-1 font-semibold text-[#e7653c] hover:underline"
                  >
                    Check-in ({checkedIn}/{issued}) →
                  </Link>
                </td>
                {actions && (
                  <td className="py-3.5">
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      <Link href={`/events/${event.slug}`} className="text-slate-500 hover:text-slate-900">
                        View
                      </Link>
                      {event.status === "draft" && (
                        <Link
                          href={`/organizer/events/${event.id}/edit`}
                          className="font-bold text-[#e7653c]"
                        >
                          Edit
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => onAction?.("duplicate", event)}
                        className="text-slate-500 hover:text-slate-900"
                      >
                        Duplicate
                      </button>
                      {event.status === "draft" && (
                        <button
                          type="button"
                          onClick={() => onAction?.("publish", event)}
                          className="font-bold text-emerald-700 hover:underline"
                        >
                          Publish
                        </button>
                      )}
                      {event.status === "published" && (
                        <button
                          type="button"
                          onClick={() => onAction?.("cancel", event)}
                          className="text-amber-700 hover:underline"
                        >
                          Cancel
                        </button>
                      )}
                      {event.status === "draft" && (
                        <button
                          type="button"
                          onClick={() => onAction?.("delete", event)}
                          className="text-rose-600 hover:underline"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      {events.length === 0 && (
        <p className="py-10 text-center text-sm text-slate-500">
          Không có sự kiện nào khớp bộ lọc.
        </p>
      )}
    </div>
  );
}
