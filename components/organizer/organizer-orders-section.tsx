"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import {
  formatVietnamDate,
  formatVietnamDateTime,
  formatVndCurrency,
  type ManagedEvent,
  type ManagedOrderDto,
} from "@/lib/catalog";
import { OrderStatusBadge } from "./organizer-shared";

interface OrganizerOrdersSectionProps {
  query: string;
  onQueryChange: (value: string) => void;
  selectedEventFilter: string;
  onSelectedEventFilterChange: (value: string) => void;
  orderStatusFilter: string;
  onOrderStatusFilterChange: (value: string) => void;
  events: ManagedEvent[];
  totalOrdersCount: number;
  filteredOrders: ManagedOrderDto[];
}

export function OrganizerOrdersSection({
  query,
  onQueryChange,
  selectedEventFilter,
  onSelectedEventFilterChange,
  orderStatusFilter,
  onOrderStatusFilterChange,
  events,
  totalOrdersCount,
  filteredOrders,
}: OrganizerOrdersSectionProps) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <label className="header-search min-w-[220px] flex-1 !bg-white">
            <Search size={16} className="text-slate-400" />
            <input
              aria-label="Tìm kiếm đơn hàng"
              placeholder="Tìm mã đơn, tên khách, email, sự kiện..."
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
            />
          </label>
          <select
            aria-label="Lọc theo sự kiện"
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
          <select
            aria-label="Lọc trạng thái đơn hàng"
            value={orderStatusFilter}
            onChange={(e) => onOrderStatusFilterChange(e.target.value)}
            className="h-10 rounded-full border border-slate-200 bg-white px-4 text-xs"
          >
            <option value="all">Mọi trạng thái ({totalOrdersCount})</option>
            <option value="Paid">Paid (Đã thanh toán)</option>
            <option value="PendingPayment">PendingPayment (Chờ thanh toán)</option>
            <option value="Expired">Expired (Hết hạn)</option>
            <option value="Cancelled">Cancelled (Đã hủy)</option>
            <option value="Refunded">Refunded (Hoàn tiền)</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              {[
                "Mã đơn",
                "Sự kiện / Phiên",
                "Khách hàng",
                "Ngày tạo (GMT+7)",
                "Số lượng / Loại vé",
                "Tổng tiền",
                "Trạng thái",
              ].map((cell) => (
                <th key={cell} className="pb-3 pr-3">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order.id} className="border-t border-slate-100">
                <td className="py-3.5 pr-3 font-mono font-bold text-slate-900">
                  {order.orderNumber}
                </td>
                <td className="py-3.5 pr-3">
                  <Link
                    href={`/organizer/events/${order.eventSlug}/attendees`}
                    className="font-bold text-slate-900 hover:text-[#e7653c]"
                  >
                    {order.eventTitle}
                  </Link>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {order.sessionName} · {formatVietnamDate(order.sessionStartsAtUtc)}
                  </div>
                </td>
                <td className="py-3.5 pr-3">
                  <div className="font-semibold text-slate-800">{order.buyerName}</div>
                  <div className="text-[11px] text-slate-500">{order.buyerEmail}</div>
                </td>
                <td className="py-3.5 pr-3 text-slate-500">
                  {formatVietnamDateTime(order.createdAtUtc)}
                </td>
                <td className="py-3.5 pr-3">
                  <span className="font-bold">{order.quantity} vé</span>
                  <div className="text-[11px] text-slate-500">{order.ticketSummary}</div>
                </td>
                <td className="py-3.5 pr-3 font-bold text-slate-900">
                  {formatVndCurrency(order.totalAmount, order.currency)}
                </td>
                <td className="py-3.5">
                  <OrderStatusBadge status={order.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredOrders.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">
            Không có đơn hàng nào khớp bộ lọc hiện tại.
          </p>
        )}
      </div>
    </section>
  );
}
