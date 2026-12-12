"use client";

import { Search } from "lucide-react";
import {
  formatVietnamDateTime,
  formatVndCurrency,
  type ManagedOrderDto,
} from "@/lib/catalog";

interface AdminOrdersTabProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  orderStatusFilter: string;
  onOrderStatusFilterChange: (value: string) => void;
  totalOrdersCount: number;
  filteredOrders: ManagedOrderDto[];
}

export function AdminOrdersTab({
  searchQuery,
  onSearchQueryChange,
  orderStatusFilter,
  onOrderStatusFilterChange,
  totalOrdersCount,
  filteredOrders,
}: AdminOrdersTabProps) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="header-search flex-1 !bg-white">
          <Search size={16} className="text-slate-400" />
          <input
            aria-label="Tìm đơn hàng toàn sàn"
            placeholder="Tìm mã đơn, tên khách, email, sự kiện..."
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
          />
        </label>
        <select
          aria-label="Lọc trạng thái đơn hàng"
          value={orderStatusFilter}
          onChange={(e) => onOrderStatusFilterChange(e.target.value)}
          className="h-10 rounded-full border border-slate-200 bg-white px-4 text-xs"
        >
          <option value="all">Tất cả trạng thái ({totalOrdersCount})</option>
          <option value="Paid">Paid</option>
          <option value="PendingPayment">PendingPayment</option>
          <option value="Expired">Expired</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              {[
                "Mã đơn",
                "Sự kiện / Phiên",
                "Khách hàng",
                "Thời gian tạo (GMT+7)",
                "Số lượng",
                "Tổng tiền",
                "Trạng thái",
              ].map((h) => (
                <th key={h} className="pb-3 pr-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((ord) => (
              <tr key={ord.id} className="border-t border-slate-100">
                <td className="py-3.5 pr-3 font-mono font-bold text-slate-900">
                  {ord.orderNumber}
                </td>
                <td className="py-3.5 pr-3">
                  <div className="font-bold text-slate-900">{ord.eventTitle}</div>
                  <div className="text-[11px] text-slate-400">{ord.sessionName}</div>
                </td>
                <td className="py-3.5 pr-3">
                  <div className="font-semibold text-slate-800">{ord.buyerName}</div>
                  <div className="text-[11px] text-slate-500">{ord.buyerEmail}</div>
                </td>
                <td className="py-3.5 pr-3 text-slate-500">
                  {formatVietnamDateTime(ord.createdAtUtc)}
                </td>
                <td className="py-3.5 pr-3">
                  <span className="font-bold">{ord.quantity} vé</span>
                  <div className="text-[11px] text-slate-500">{ord.ticketSummary}</div>
                </td>
                <td className="py-3.5 pr-3 font-bold text-slate-900">
                  {formatVndCurrency(ord.totalAmount, ord.currency)}
                </td>
                <td className="py-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      ord.status === "Paid"
                        ? "bg-emerald-50 text-emerald-700"
                        : ord.status === "PendingPayment"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {ord.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredOrders.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">
            Không tìm thấy đơn hàng nào.
          </p>
        )}
      </div>
    </section>
  );
}
