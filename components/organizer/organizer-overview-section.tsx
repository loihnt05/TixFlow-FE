"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import {
  formatVndCurrency,
  VIETNAM_TIME_ZONE,
  type EventSalesSummaryDto,
  type ManagedAnalyticsDto,
  type ManagedEvent,
  type ManagedOrderDto,
} from "@/lib/catalog";
import { RANGE_OPTIONS, type OrganizerStatCard } from "./organizer-helpers";
import { EventRows, OrderStatusBadge, SalesChart } from "./organizer-shared";

interface OrganizerOverviewSectionProps {
  stats: OrganizerStatCard[];
  analytics: ManagedAnalyticsDto | null;
  orders: ManagedOrderDto[];
  events: ManagedEvent[];
  eventBreakdownMap: Map<string, EventSalesSummaryDto>;
  rangeDays: number;
  onRangeDaysChange: (days: number) => void;
}

export function OrganizerOverviewSection({
  stats,
  analytics,
  orders,
  events,
  eventBreakdownMap,
  rangeDays,
  onRangeDaysChange,
}: OrganizerOverviewSectionProps) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, value, delta, Icon }) => (
          <div key={title} className="rounded-2xl border border-slate-100 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>{title}</span>
              <Icon size={16} className="text-[#e7653c]" />
            </div>
            <div className="mt-3 text-2xl font-extrabold tracking-tight">{value}</div>
            <div className="mt-1 text-[11px] text-emerald-700">{delta}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs text-slate-600">
        <Info size={15} className="mt-0.5 shrink-0 text-[#e7653c]" />
        <div>
          <span className="font-bold text-slate-800">Quy tắc tổng hợp dữ liệu (DB Aggregation): </span>
          {analytics?.policyNote ??
            "Chỉ tính đơn hàng trạng thái Paid. Các đơn PendingPayment, Cancelled, Expired, Refunded được tách riêng."}{" "}
          Khung thời gian nhóm theo múi giờ{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px]">
            {analytics?.timeZone ?? VIETNAM_TIME_ZONE}
          </code>{" "}
          (GMT+7).
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold">
                Biểu đồ bán vé & doanh thu (Paid)
              </h2>
              <p className="mt-1 text-[11px] text-slate-500">
                Từ {analytics?.windowStartLocalDate} đến {analytics?.windowEndLocalDate} ({VIETNAM_TIME_ZONE}) ·{" "}
                {analytics?.windowTicketsSold ?? 0} vé · {formatVndCurrency(analytics?.windowPaidRevenue ?? 0)}
              </p>
            </div>
            <select
              aria-label="Chọn khoảng thời gian"
              value={rangeDays}
              onChange={(e) => onRangeDaysChange(Number(e.target.value))}
              className="h-8 rounded-full border border-slate-200 bg-white px-3 text-[11px] font-semibold text-slate-700"
            >
              {RANGE_OPTIONS.map((opt) => (
                <option key={opt.days} value={opt.days}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <SalesChart series={analytics?.dailySeries ?? []} />
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold">Đơn hàng gần đây</h2>
            <span className="text-[11px] text-slate-400">{orders.length} đơn</span>
          </div>
          <div className="mt-4 space-y-3.5">
            {orders.slice(0, 6).map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between gap-3 border-b border-slate-50 pb-2.5 last:border-b-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-slate-900">
                    {order.eventTitle}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    <span className="font-mono font-semibold">{order.orderNumber}</span> · {order.buyerName} ({order.quantity} vé)
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-xs font-bold text-slate-900">
                    {formatVndCurrency(order.totalAmount, order.currency)}
                  </div>
                  <div className="mt-0.5">
                    <OrderStatusBadge status={order.status} />
                  </div>
                </div>
              </div>
            ))}
            {orders.length === 0 && (
              <p className="py-8 text-center text-xs text-slate-400">
                Chưa có đơn hàng nào phát sinh cho sự kiện của bạn.
              </p>
            )}
          </div>
          <Link
            href="/organizer/orders"
            className="mt-4 inline-block text-xs font-bold text-[#e7653c]"
          >
            Xem tất cả đơn hàng →
          </Link>
        </section>
      </div>

      <section className="mt-5 rounded-2xl border border-slate-100 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold">Sự kiện của bạn</h2>
            <p className="mt-1 text-[11px] text-slate-500">
              Số vé bán và doanh thu bên dưới được tổng hợp trực tiếp từ các đơn hàng Paid trong DB
            </p>
          </div>
          <Link href="/organizer/events" className="text-xs font-bold text-[#e7653c]">
            Quản lý sự kiện →
          </Link>
        </div>
        <EventRows events={events.slice(0, 6)} breakdownMap={eventBreakdownMap} />
      </section>
    </>
  );
}
