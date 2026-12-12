"use client";

import Link from "next/link";
import { Compass, RefreshCw, ShoppingBag } from "lucide-react";
import { useAccount } from "@/components/account/account-context";
import { TableSkeleton } from "@/components/states/skeletons";
import { SectionHeader } from "./account-section-header";

const money = new Intl.NumberFormat("en-US");

function orderStatusBadgeClass(status: string): string {
  switch (status) {
    case "Paid":
      return "bg-emerald-50 text-emerald-700";
    case "PendingPayment":
      return "bg-amber-50 text-amber-700";
    case "Refunded":
      return "bg-sky-50 text-sky-700";
    case "Cancelled":
    case "Expired":
      return "bg-gray-100 text-gray-600";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

function formatOrderStatus(status: string): string {
  if (status === "PendingPayment") return "Pending Payment";
  return status;
}

export function AccountOrdersSection() {
  const { orders, ordersLoading, ordersError, refreshOrders } = useAccount();

  return (
    <div>
      <SectionHeader
        title="Order History"
        description="Track your ticket orders, quantities, and payment settlement status"
        action={
          <button
            type="button"
            onClick={() => void refreshOrders()}
            disabled={ordersLoading}
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:border-[#ef5360] hover:text-[#ef5360] disabled:opacity-60"
          >
            <RefreshCw size={13} className={ordersLoading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        }
      />

      {ordersError && (
        <p className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700" role="alert">
          {ordersError}
        </p>
      )}

      <div className="mt-6">
        {ordersLoading && orders.length === 0 ? (
          <TableSkeleton rows={4} columns={5} />
        ) : orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="border-b border-gray-100 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                <tr>
                  <th className="pb-3 pr-4">Order Number</th>
                  <th className="pb-3 pr-4">Event &amp; Items</th>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/60">
                    <td className="py-3.5 pr-4 font-mono font-bold text-[#2B212B]">
                      {order.orderNumber || order.id}
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="font-semibold text-gray-800">{order.eventName}</div>
                      <div className="mt-0.5 text-[11px] text-gray-500">
                        {order.eventSessionName ? `${order.eventSessionName} • ` : ""}
                        {order.items?.length > 0
                          ? order.items
                              .map((item) => `${item.quantity}× ${item.ticketTypeNameSnapshot}`)
                              .join(", ")
                          : "Ticket order"}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap text-gray-500">
                      {new Date(order.createdAtUtc).toLocaleDateString("en-GB", {
                        timeZone: "Asia/Ho_Chi_Minh",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap font-bold text-[#ef5360]">
                      {money.format(order.totalAmount)} {order.currency}
                    </td>
                    <td className="py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${orderStatusBadgeClass(
                            order.status,
                          )}`}
                        >
                          {formatOrderStatus(order.status)}
                        </span>
                        {order.status === "Paid" && (
                          <Link
                            href="/account/tickets"
                            scroll={false}
                            className="text-[11px] font-semibold text-[#ef5360] hover:underline"
                          >
                            Tickets →
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-200 px-6 py-12 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#FFEFF0] text-[#ef5360]">
              <ShoppingBag size={20} />
            </span>
            <p className="mt-3 text-sm font-bold text-[#2B212B]">No orders yet</p>
            <p className="mx-auto mt-1 max-w-md text-xs text-gray-500">
              You haven&apos;t placed any ticket orders under this account yet. Pick a seeded event to test hold, checkout, and payment settlement.
            </p>
            <Link
              href="/events"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#ef5360] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#ec3746]"
            >
              <Compass size={14} />
              <span>Discover Events</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
