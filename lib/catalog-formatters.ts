import type { Event } from "@/lib/mock/events";

export const VIETNAM_TIME_ZONE = "Asia/Ho_Chi_Minh";

export function formatVndCurrency(amount: number, currency = "VND"): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  if (currency.trim().toUpperCase() === "VND") {
    return `${safeAmount.toLocaleString("vi-VN")} ₫`;
  }
  return `${safeAmount.toLocaleString("en-US")} ${currency}`;
}

export function formatVietnamDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: VIETNAM_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatVietnamDateTime(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: VIETNAM_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

export function dateInVietnamIso(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: VIETNAM_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function timeInVietnam(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: VIETNAM_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

export function resolveTicketSaleStatus(
  availableQuantity: number,
  saleStart?: string,
  saleEnd?: string,
): Event["ticketTypes"][number]["status"] {
  const now = Date.now();
  if (saleStart) {
    const startMs = Date.parse(saleStart);
    if (!Number.isNaN(startMs) && now < startMs) return "not_started";
  }
  if (saleEnd) {
    const endMs = Date.parse(saleEnd);
    if (!Number.isNaN(endMs) && now > endMs) return "ended";
  }
  return availableQuantity <= 0 ? "sold_out" : "available";
}
