"use client";

import {
  formatVndCurrency,
  VIETNAM_TIME_ZONE,
  type EventSalesSummaryDto,
  type ManagedAnalyticsDto,
  type ManagedEvent,
} from "@/lib/catalog";
import { RANGE_OPTIONS } from "./organizer-helpers";
import { EventRows, SalesChart } from "./organizer-shared";

interface OrganizerAnalyticsSectionProps {
  analytics: ManagedAnalyticsDto | null;
  events: ManagedEvent[];
  eventBreakdownMap: Map<string, EventSalesSummaryDto>;
  rangeDays: number;
  onRangeDaysChange: (days: number) => void;
  selectedEventFilter: string;
  onSelectedEventFilterChange: (value: string) => void;
  paidTicketsSold: number;
  paidRevenue: number;
  paidOrdersCount: number;
  checkedInCount: number;
  issuedTicketsCount: number;
}

export function OrganizerAnalyticsSection({
  analytics,
  events,
  eventBreakdownMap,
  rangeDays,
  onRangeDaysChange,
  selectedEventFilter,
  onSelectedEventFilterChange,
  paidTicketsSold,
  paidRevenue,
  paidOrdersCount,
  checkedInCount,
  issuedTicketsCount,
}: OrganizerAnalyticsSectionProps) {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {RANGE_OPTIONS.map((item) => (
            <button
              key={item.days}
              type="button"
              onClick={() => onRangeDaysChange(item.days)}
              className={`rounded-full px-4 py-2 text-xs font-bold ${
                rangeDays === item.days
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <select
          aria-label="Lọc báo cáo theo sự kiện"
          value={selectedEventFilter}
          onChange={(e) => onSelectedEventFilterChange(e.target.value)}
          className="h-10 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold"
        >
          <option value="all">Tất cả sự kiện của bạn ({events.length})</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.slug}>
              {ev.title}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <div className="font-bold text-slate-900">
          Định nghĩa chỉ số báo cáo (APP-23 · Nguồn PostgreSQL):
        </div>
        <ul className="mt-1.5 list-disc space-y-1 pl-4">
          <li>
            <strong>Doanh thu & Vé đã bán:</strong> Chỉ tính trên các đơn hàng có trạng thái{" "}
            <code className="rounded bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-700">Paid</code>.
          </li>
          <li>
            <strong>Múi giờ (Timezone):</strong> Toàn bộ biểu đồ theo ngày sử dụng múi giờ{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-bold">
              {analytics?.timeZone ?? VIETNAM_TIME_ZONE}
            </code>{" "}
            (GMT+7, từ {analytics?.windowStartLocalDate} đến {analytics?.windowEndLocalDate}).
          </li>
          <li>
            <strong>Xử lý đơn hủy / hết hạn / chờ thanh toán:</strong> Đơn{" "}
            <code className="rounded bg-rose-50 px-1 py-0.5 text-rose-700">
              Cancelled ({analytics?.cancelledOrdersCount ?? 0})
            </code>
            ,{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
              Expired ({analytics?.expiredOrdersCount ?? 0})
            </code>
            ,{" "}
            <code className="rounded bg-amber-50 px-1 py-0.5 text-amber-700">
              Refunded ({analytics?.refundedOrdersCount ?? 0})
            </code>{" "}
            (tổng giá trị loại trừ:{" "}
            <strong>{formatVndCurrency(analytics?.excludedOrdersAmount ?? 0)}</strong>) và{" "}
            <code className="rounded bg-blue-50 px-1 py-0.5 text-blue-700">
              PendingPayment ({analytics?.pendingOrdersCount ?? 0})
            </code>{" "}
            không được cộng vào doanh thu thực nhận.
          </li>
        </ul>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Tổng vé đã bán (Paid)",
            value: paidTicketsSold.toLocaleString("vi-VN"),
            sub: `Trong ${rangeDays} ngày qua: ${(
              analytics?.windowTicketsSold ?? 0
            ).toLocaleString("vi-VN")} vé`,
          },
          {
            label: "Tổng doanh thu (Paid)",
            value: formatVndCurrency(paidRevenue),
            sub: `Trong ${rangeDays} ngày qua: ${formatVndCurrency(
              analytics?.windowPaidRevenue ?? 0,
            )}`,
          },
          {
            label: "Đơn hàng thành công (Paid)",
            value: paidOrdersCount.toLocaleString("vi-VN"),
            sub: `Đơn hủy/hết hạn đã loại trừ: ${
              (analytics?.cancelledOrdersCount ?? 0) +
              (analytics?.expiredOrdersCount ?? 0) +
              (analytics?.refundedOrdersCount ?? 0)
            }`,
          },
          {
            label: "Khách đã Check-in / Phát vé",
            value: `${checkedInCount.toLocaleString("vi-VN")} / ${issuedTicketsCount.toLocaleString("vi-VN")}`,
            sub: "Tổng hợp từ bảng tickets (Used / Issued)",
          },
        ].map(({ label, value, sub }) => (
          <div key={label} className="rounded-2xl border border-slate-100 bg-white p-4">
            <span className="text-xs font-semibold text-slate-500">{label}</span>
            <div className="mt-2 text-2xl font-extrabold text-slate-900">{value}</div>
            <div className="mt-1 text-[11px] text-slate-500">{sub}</div>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-slate-100 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold">
              Doanh thu & Số vé bán theo ngày ({analytics?.windowStartLocalDate} →{" "}
              {analytics?.windowEndLocalDate})
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Múi giờ {analytics?.timeZone ?? VIETNAM_TIME_ZONE} · Chỉ tính đơn hàng Paid
            </p>
          </div>
        </div>
        <SalesChart series={analytics?.dailySeries ?? []} />
      </div>

      <div className="mt-5 rounded-2xl border border-slate-100 bg-white p-5">
        <h2 className="mb-4 text-sm font-extrabold">
          Chi tiết doanh thu & vé theo từng sự kiện
        </h2>
        <EventRows events={events} breakdownMap={eventBreakdownMap} />
      </div>
    </>
  );
}
