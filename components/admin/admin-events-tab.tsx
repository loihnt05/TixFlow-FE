"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import {
  formatVietnamDateTime,
  formatVndCurrency,
  type EventSalesSummaryDto,
  type ManagedEvent,
} from "@/lib/catalog";

interface AdminEventsTabProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  eventStatusFilter: string;
  onEventStatusFilterChange: (value: string) => void;
  totalEventsCount: number;
  filteredEvents: ManagedEvent[];
  eventBreakdownMap: Map<string, EventSalesSummaryDto>;
  onEventLifecycle: (
    action: "publish" | "cancel" | "complete" | "delete",
    ev: ManagedEvent,
  ) => Promise<void>;
}

export function AdminEventsTab({
  searchQuery,
  onSearchQueryChange,
  eventStatusFilter,
  onEventStatusFilterChange,
  totalEventsCount,
  filteredEvents,
  eventBreakdownMap,
  onEventLifecycle,
}: AdminEventsTabProps) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="header-search flex-1 !bg-white">
          <Search size={16} className="text-slate-400" />
          <input
            aria-label="Tìm sự kiện toàn sàn"
            placeholder="Tìm theo tên sự kiện, slug, nhà tổ chức..."
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
          />
        </label>
        <select
          aria-label="Lọc trạng thái sự kiện"
          value={eventStatusFilter}
          onChange={(e) => onEventStatusFilterChange(e.target.value)}
          className="h-10 rounded-full border border-slate-200 bg-white px-4 text-xs"
        >
          <option value="all">Tất cả trạng thái ({totalEventsCount})</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              {[
                "Sự kiện",
                "Nhà tổ chức",
                "Trạng thái",
                "Ngày diễn ra (GMT+7)",
                "Vé Paid / Sức chứa",
                "Doanh thu Paid",
                "Thao tác quản trị",
              ].map((h) => (
                <th key={h} className="pb-3 pr-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredEvents.map((ev) => {
              const summary = eventBreakdownMap.get(ev.id);
              return (
                <tr key={ev.id} className="border-t border-slate-100">
                  <td className="py-3.5 pr-3">
                    <Link
                      href={`/events/${ev.slug}`}
                      className="font-bold text-slate-900 hover:text-[#e7653c]"
                    >
                      {ev.title}
                    </Link>
                    <div className="font-mono text-[10px] text-slate-400">{ev.slug}</div>
                  </td>
                  <td className="py-3.5 pr-3 font-medium text-slate-700">
                    {ev.organizer.name}
                  </td>
                  <td className="py-3.5 pr-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${
                        ev.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : ev.status === "draft"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {ev.status}
                    </span>
                  </td>
                  <td className="py-3.5 pr-3 text-slate-500">
                    {formatVietnamDateTime(ev.startDate)}
                  </td>
                  <td className="py-3.5 pr-3">
                    <span className="font-bold">
                      {(summary?.ticketsSold ?? 0).toLocaleString("vi-VN")}
                    </span>{" "}
                    / {(summary?.capacity ?? 0).toLocaleString("vi-VN")}
                  </td>
                  <td className="py-3.5 pr-3 font-bold text-slate-900">
                    {formatVndCurrency(summary?.paidRevenue ?? 0)}
                  </td>
                  <td className="py-3.5">
                    <div className="flex flex-wrap gap-2">
                      {ev.status === "draft" && (
                        <button
                          type="button"
                          onClick={() => void onEventLifecycle("publish", ev)}
                          className="font-bold text-emerald-700 hover:underline"
                        >
                          Publish
                        </button>
                      )}
                      {ev.status === "published" && (
                        <>
                          <button
                            type="button"
                            onClick={() => void onEventLifecycle("cancel", ev)}
                            className="font-bold text-amber-700 hover:underline"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => void onEventLifecycle("complete", ev)}
                            className="font-bold text-blue-700 hover:underline"
                          >
                            Complete
                          </button>
                        </>
                      )}
                      {ev.status === "draft" && (
                        <button
                          type="button"
                          onClick={() => void onEventLifecycle("delete", ev)}
                          className="font-bold text-rose-600 hover:underline"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
