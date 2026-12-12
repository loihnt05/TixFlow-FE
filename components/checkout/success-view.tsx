"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Event } from "@/lib/mock/events";
import { useApi } from "@/lib/api";
import {
  OrderVerificationSummary,
  TicketDeliverySummaryCard,
  type SavedOrder,
} from "@/components/checkout/success-ticket-summary";

export function SuccessView({ event, orderId }: { event?: Event; orderId?: string }) {
  const api = useApi();
  const [order] = useState<SavedOrder | null>(null);
  const [orderStatus, setOrderStatus] = useState<string>();
  const [orderTotal, setOrderTotal] = useState<number>();
  const [orderNumber, setOrderNumber] = useState<string>();
  const [orderCurrency, setOrderCurrency] = useState<string>("VND");
  const [fetchError, setFetchError] = useState<string>();
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrderStatus = async (signal?: AbortSignal) => {
    if (!orderId) return;
    setRefreshing(true);
    setFetchError(undefined);
    try {
      const result = await api<{
        data: { status: string; totalAmount: number; currency: string; orderNumber: string };
      }>(`/api/v1/orders/${orderId}`, signal);
      setOrderStatus(result.data.status);
      setOrderTotal(result.data.totalAmount);
      setOrderNumber(result.data.orderNumber);
      if (result.data.currency) setOrderCurrency(result.data.currency);
      setFetchError(undefined);
      return result.data.status;
    } catch (cause) {
      if (!signal?.aborted) {
        setOrderStatus("Unavailable");
        setFetchError(cause instanceof Error ? cause.message : "Unable to verify order status.");
      }
      return undefined;
    } finally {
      if (!signal?.aborted) setRefreshing(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      const controller = new AbortController();
      let timer: number | undefined;
      const poll = async () => {
        const status = await fetchOrderStatus(controller.signal);
        if (status === "PendingPayment" && !controller.signal.aborted) {
          timer = window.setTimeout(poll, 1500);
        }
      };
      void poll();
      return () => {
        controller.abort();
        if (timer) window.clearTimeout(timer);
      };
    }
  }, [api, orderId]);

  const eventHref = event ? `/events/${event.slug}` : "/events";

  if (!orderId) {
    return (
      <main className="container py-20 text-center">
        <h1 className="text-2xl font-bold">Order ID is missing</h1>
        <p className="mt-3">Open your order history to verify the payment and ticket status.</p>
        <Link href="/account/orders" className="mt-5 inline-block text-[#ef5360]">
          View orders
        </Link>
      </main>
    );
  }

  if (orderId) {
    return (
      <main className="min-h-screen bg-[#FDFCFD] px-4 py-16">
        <OrderVerificationSummary
          orderId={orderId}
          orderNumber={orderNumber}
          orderStatus={orderStatus}
          orderTotal={orderTotal}
          orderCurrency={orderCurrency}
          fetchError={fetchError}
          refreshing={refreshing}
          onRetry={() => void fetchOrderStatus()}
        />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFCFD] pb-20 pt-8 sm:pt-12">
      <div className="container max-w-xl">
        <TicketDeliverySummaryCard event={event} order={order} eventHref={eventHref} />
      </div>
    </main>
  );
}
