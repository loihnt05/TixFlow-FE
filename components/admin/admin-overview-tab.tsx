"use client";

import { Building2, CalendarDays, CircleDollarSign, Ticket } from "lucide-react";
import {
  formatVndCurrency,
  type ManagedAnalyticsDto,
  type ManagedEvent,
  type ManagedOrderDto,
  type ManagedUserDto,
  type OrganizerProfile,
} from "@/lib/catalog";

interface AdminOverviewTabProps {
  organizers: OrganizerProfile[];
  users: ManagedUserDto[];
  events: ManagedEvent[];
  orders: ManagedOrderDto[];
  analytics: ManagedAnalyticsDto | null;
  onNavigateTab: (tab: "organizers" | "orders") => void;
}

export function AdminOverviewTab({
  organizers,
  users,
  events,
  orders,
  analytics,
  onNavigateTab,
}: AdminOverviewTabProps) {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Nhà tổ chức & Tài khoản",
            value: `${organizers.length} Organizers`,
            sub: `${users.length} tài khoản đã đồng bộ Keycloak`,
            Icon: Building2,
          },
          {
            title: "Sự kiện toàn sàn",
            value: String(events.length),
            sub: `${events.filter((e) => e.status === "published").length} Published · ${
              events.filter((e) => e.status === "draft").length
            } Draft · ${events.filter((e) => e.status === "cancelled").length} Cancelled`,
            Icon: CalendarDays,
          },
          {
            title: "Doanh thu toàn sàn (Paid)",
            value: formatVndCurrency(analytics?.totalPaidRevenue ?? 0),
            sub: `${analytics?.totalPaidOrdersCount ?? 0} đơn Paid · Loại trừ ${
              (analytics?.cancelledOrdersCount ?? 0) +
              (analytics?.expiredOrdersCount ?? 0) +
              (analytics?.refundedOrdersCount ?? 0)
            } đơn hủy/hết hạn`,
            Icon: CircleDollarSign,
          },
          {
            title: "Vé đã phát & Check-in",
            value: `${analytics?.totalCheckedInCount ?? 0} / ${
              analytics?.totalIssuedTicketsCount ?? 0
            }`,
            sub: `${analytics?.totalTicketsSold ?? 0} vé thuộc đơn Paid`,
            Icon: Ticket,
          },
        ].map(({ title, value, sub, Icon }) => (
          <div key={title} className="rounded-2xl border border-slate-100 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>{title}</span>
              <Icon size={16} className="text-[#e7653c]" />
            </div>
            <div className="mt-3 text-2xl font-extrabold tracking-tight">{value}</div>
            <div className="mt-1 text-[11px] text-slate-500">{sub}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold">Nhà tổ chức trên hệ thống</h2>
            <button
              type="button"
              onClick={() => onNavigateTab("organizers")}
              className="text-xs font-bold text-[#e7653c]"
            >
              Quản lý Organizers →
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {organizers.slice(0, 6).map((org) => (
              <div
                key={org.id}
                className="flex items-center justify-between border-b border-slate-50 pb-2.5 text-xs last:border-b-0 last:pb-0"
              >
                <div>
                  <div className="font-bold text-slate-900">{org.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {org.contactEmail} · <span className="font-mono">{org.slug}</span>
                  </div>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700">
                  {events.filter((e) => e.organizer.id === org.id).length} sự kiện
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold">Đơn hàng mới nhất toàn sàn</h2>
            <button
              type="button"
              onClick={() => onNavigateTab("orders")}
              className="text-xs font-bold text-[#e7653c]"
            >
              Xem tất cả ({orders.length}) →
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {orders.slice(0, 6).map((ord) => (
              <div
                key={ord.id}
                className="flex items-center justify-between border-b border-slate-50 pb-2.5 text-xs last:border-b-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="truncate font-bold text-slate-900">
                    {ord.orderNumber} · {ord.eventTitle}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {ord.buyerName} ({ord.buyerEmail})
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-bold text-slate-900">
                    {formatVndCurrency(ord.totalAmount, ord.currency)}
                  </div>
                  <span
                    className={`text-[10px] font-bold ${
                      ord.status === "Paid" ? "text-emerald-600" : "text-slate-500"
                    }`}
                  >
                    {ord.status}
                  </span>
                </div>
              </div>
            ))}
            {orders.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-400">
                Chưa có đơn hàng nào trong hệ thống.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
