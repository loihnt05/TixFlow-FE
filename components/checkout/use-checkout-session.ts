"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Event, TicketType } from "@/lib/mock/events";
import { useKeycloakAuth } from "@/components/auth-provider";
import { ApiError, useApi, type CurrentUser } from "@/lib/api";
import { useWaitingRoom } from "@/lib/waiting-room";
import type {
  AttendeeField,
  AttendeeInfo,
} from "@/components/checkout/checkout-attendee-section";
import type {
  MockPaymentOutcome,
  PaymentMethod,
} from "@/components/checkout/checkout-payment-section";

export interface CheckoutSessionInput {
  event: Event;
  ticket: TicketType;
  quantity: number;
  sessionId?: string;
  ticketId: string;
  inventoryMode: "GeneralAdmission" | "ReservedSeating";
  seatIds: string[];
  existingHoldId?: string;
  rawItems?: string;
  promoCode?: string;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function useCheckoutSession({
  event,
  ticket,
  quantity,
  sessionId,
  ticketId,
  inventoryMode,
  seatIds,
  existingHoldId,
  rawItems,
  promoCode,
}: CheckoutSessionInput) {
  const router = useRouter();
  const auth = useKeycloakAuth();
  const api = useApi();

  const [payment, setPayment] = useState<PaymentMethod>("card");
  const [mockOutcome, setMockOutcome] = useState<MockPaymentOutcome>("Succeeded");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string>();
  const [serverTotal, setServerTotal] = useState<number>();
  const [holdReady, setHoldReady] = useState(!existingHoldId);
  const [createdHold, setCreatedHold] = useState(false);
  const [holdAttempted, setHoldAttempted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);

  const waitingRoom = useWaitingRoom(sessionId, !existingHoldId && !createdHold);
  const apiRef = useRef(api);
  apiRef.current = api;

  // Attendee information is prefilled from the signed-in account (token first, then /users/me).
  // Fields the user has edited are never overwritten by a late profile response.
  const [attendee, setAttendee] = useState<AttendeeInfo>({ name: "", email: "", phone: "" });
  const editedFields = useRef(new Set<AttendeeField>());
  const [accountProfile, setAccountProfile] = useState<CurrentUser>();
  const [profileLoading, setProfileLoading] = useState(false);
  const [savePhoneToAccount, setSavePhoneToAccount] = useState(true);

  const prefillAttendee = useCallback((values: Partial<AttendeeInfo>) => {
    setAttendee((current) => {
      const next = { ...current };
      (Object.keys(values) as AttendeeField[]).forEach((field) => {
        const value = values[field]?.trim();
        if (value && !editedFields.current.has(field)) next[field] = value;
      });
      return next;
    });
  }, []);

  const updateAttendee = useCallback((field: AttendeeField, value: string) => {
    editedFields.current.add(field);
    setAttendee((current) => ({ ...current, [field]: value }));
  }, []);

  const tokenName = String(
    auth.tokenParsed?.name ?? auth.tokenParsed?.preferred_username ?? "",
  );
  const tokenEmail = String(auth.tokenParsed?.email ?? "");
  const tokenPhone = String(auth.tokenParsed?.phone_number ?? "");

  useEffect(() => {
    if (!auth.authenticated) return;
    prefillAttendee({ name: tokenName, email: tokenEmail, phone: tokenPhone });
  }, [auth.authenticated, prefillAttendee, tokenName, tokenEmail, tokenPhone]);

  useEffect(() => {
    if (!auth.authenticated) {
      setAccountProfile(undefined);
      return;
    }
    const controller = new AbortController();
    setProfileLoading(true);
    void apiRef
      .current<CurrentUser>("/api/v1/users/me", controller.signal)
      .then((profile) => {
        if (controller.signal.aborted) return;
        setAccountProfile(profile);
        prefillAttendee({
          name: profile.name,
          email: profile.email,
          phone: profile.phoneNumber ?? "",
        });
      })
      .catch(() => {
        // Non-blocking: the token claims already prefilled what they could.
      })
      .finally(() => {
        if (!controller.signal.aborted) setProfileLoading(false);
      });
    return () => controller.abort();
  }, [auth.authenticated, auth.tokenParsed?.sub, prefillAttendee]);

  const savedPhone = accountProfile?.phoneNumber?.trim() ?? "";
  const phoneDiffersFromAccount =
    Boolean(accountProfile) &&
    attendee.phone.trim() !== "" &&
    attendee.phone.trim() !== savedPhone;
  const isPrefilledFromAccount =
    auth.authenticated &&
    Boolean(attendee.name || attendee.email || attendee.phone) &&
    editedFields.current.size === 0;

  const currency = event.currency ?? ticket.currency ?? "VND";

  const cartLines = useMemo(() => {
    if (rawItems) {
      const parsed = rawItems
        .split(",")
        .map((pair) => {
          const [id, qtyStr] = pair.split(":");
          const found = event.ticketTypes.find((t) => t.id === id);
          const q = Number.parseInt(qtyStr ?? "0", 10);
          if (!found || !Number.isFinite(q) || q <= 0) return null;
          return { ticket: found, quantity: q };
        })
        .filter((item): item is { ticket: TicketType; quantity: number } => Boolean(item));
      if (parsed.length > 0) return parsed;
    }
    const safeQ = quantity > 0 ? quantity : 1;
    return [{ ticket, quantity: safeQ }];
  }, [rawItems, event.ticketTypes, ticket, quantity]);

  const appliedPromoRule = useMemo(() => {
    if (!promoCode) return null;
    return (
      event.promoCodes?.find(
        (rule) => rule.code.toUpperCase() === promoCode.trim().toUpperCase(),
      ) ?? null
    );
  }, [promoCode, event.promoCodes]);

  const seatIdsKey = seatIds.join(",");

  useEffect(() => {
    if (!existingHoldId || !auth.authenticated) return;
    const controller = new AbortController();
    setHoldReady(false);
    void apiRef
      .current<{
        data: {
          eventSessionId: string;
          status: string;
          totalAmount: number;
          expiresAtUtc: string;
          items: Array<{ ticketTypeId: string; quantity: number; seatIds: string[] }>;
        };
      }>(`/api/v1/holds/${encodeURIComponent(existingHoldId)}`, controller.signal)
      .then(({ data }) => {
        const item = data.items[0];
        if (
          data.status !== "Active" ||
          data.eventSessionId !== sessionId ||
          data.items.length !== 1 ||
          item.ticketTypeId !== ticketId ||
          item.quantity !== quantity ||
          [...item.seatIds].sort().join() !== [...seatIds].sort().join()
        ) {
          throw new Error(
            "Hold không khớp lựa chọn hoặc không còn hiệu lực. Vui lòng chọn lại vé.",
          );
        }
        const remaining = Math.max(
          0,
          Math.floor((Date.parse(data.expiresAtUtc) - Date.now()) / 1000),
        );
        if (!remaining) throw new Error("Hold đã hết hạn. Vui lòng chọn lại vé.");
        setServerTotal(data.totalAmount);
        setTimeLeft(remaining);
        setHoldReady(true);
      })
      .catch((cause) => {
        if (!controller.signal.aborted) {
          setCheckoutError(cause instanceof Error ? cause.message : "Không đọc được hold.");
        }
      });
    return () => controller.abort();
  }, [
    existingHoldId,
    auth.authenticated,
    auth.tokenParsed?.sub,
    sessionId,
    ticketId,
    quantity,
    seatIdsKey,
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${minutes}:${seconds.toString().padStart(2, "0")}`;

  const safeQuantity = cartLines.reduce((sum, l) => sum + l.quantity, 0);
  const hasBackendUuid =
    Boolean(sessionId) && UUID_PATTERN.test(sessionId ?? "") && UUID_PATTERN.test(ticketId);
  const holdStorageKey = `tixflow-hold-idempotency-${sessionId}-${ticketId}-${safeQuantity}-${seatIds.join("-")}`;
  const holdAttemptedKey = `${holdStorageKey}-attempted`;

  useEffect(() => {
    setHoldAttempted(sessionStorage.getItem(holdAttemptedKey) === "true");
  }, [holdAttemptedKey]);

  const subtotal = cartLines.reduce((sum, line) => sum + line.ticket.price * line.quantity, 0);
  const discountAmount = appliedPromoRule
    ? appliedPromoRule.discountType === "percent"
      ? Math.min(subtotal, (subtotal * appliedPromoRule.amount) / 100)
      : Math.min(subtotal, appliedPromoRule.amount)
    : 0;
  const netAfterDiscount = Math.max(0, subtotal - discountAmount);
  const vatRate = event.vatRate ?? 0;
  const isVatExclusive = vatRate > 0 && event.vatIncluded === false;
  const exclusiveVatAmount = isVatExclusive
    ? Math.round(netAfterDiscount * vatRate * 100) / 100
    : 0;
  const total = netAfterDiscount + exclusiveVatAmount;
  const displayedTotal = serverTotal ?? total;
  const isFreeRegistration = displayedTotal === 0;

  const waitingForTurn =
    hasBackendUuid &&
    auth.authenticated &&
    !existingHoldId &&
    !createdHold &&
    !holdAttempted &&
    !["direct", "admitted"].includes(waitingRoom.phase);

  const submitDisabled =
    submitting ||
    (Boolean(existingHoldId) && (!holdReady || timeLeft <= 0)) ||
    waitingForTurn;

  async function completeOrder(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    if (existingHoldId && (!holdReady || timeLeft <= 0)) return;
    if (!auth.authenticated) {
      await auth.login(window.location.href);
      return;
    }
    if (
      hasBackendUuid &&
      !existingHoldId &&
      !createdHold &&
      !holdAttempted &&
      !["direct", "admitted"].includes(waitingRoom.phase)
    ) {
      setCheckoutError("Hãy chờ đến lượt trước khi giữ vé.");
      return;
    }
    if (
      hasBackendUuid &&
      !existingHoldId &&
      !createdHold &&
      !holdAttempted &&
      waitingRoom.phase === "admitted" &&
      (!waitingRoom.admissionToken || (waitingRoom.expiresAtUnixMs ?? 0) <= Date.now() + 3000)
    ) {
      waitingRoom.retry();
      setCheckoutError("Lượt vừa hết hạn. Đang kiểm tra lại phòng chờ.");
      return;
    }

    // Remember the phone on the account so future checkouts are prefilled (best effort).
    if (phoneDiffersFromAccount && savePhoneToAccount) {
      void api<CurrentUser>("/api/v1/users/me", {
        method: "PATCH",
        body: JSON.stringify({ phoneNumber: attendee.phone.trim() }),
      })
        .then(setAccountProfile)
        .catch(() => {
          // Saving the phone must never block the order.
        });
    }

    if (!hasBackendUuid || !sessionId) {
      setCheckoutError(
        "Session or ticket ID is missing. Please start checkout from a valid ticket selection.",
      );
      return;
    }

    setSubmitting(true);
    setCheckoutError(undefined);
    try {
      const holdKey = sessionStorage.getItem(holdStorageKey) ?? crypto.randomUUID();
      sessionStorage.setItem(holdStorageKey, holdKey);
      if (!existingHoldId) {
        sessionStorage.setItem(holdAttemptedKey, "true");
        setHoldAttempted(true);
      }
      const holdResult = existingHoldId
        ? await api<{
            data: { id: string; version: number; totalAmount: number; expiresAtUtc: string };
          }>(`/api/v1/holds/${encodeURIComponent(existingHoldId)}`)
        : await api<{
            data: { id: string; version: number; totalAmount: number; expiresAtUtc: string };
          }>("/api/v1/holds", {
            method: "POST",
            headers: {
              "Idempotency-Key": holdKey,
              ...(waitingRoom.phase === "admitted" && waitingRoom.admissionToken
                ? { "X-Admission-Token": waitingRoom.admissionToken }
                : {}),
            },
            body: JSON.stringify({
              eventSessionId: sessionId,
              items: [
                {
                  ticketTypeId: ticketId,
                  inventoryMode,
                  quantity: quantity > 0 ? quantity : 1,
                  ...(seatIds.length ? { seatIds } : {}),
                },
              ],
            }),
          });
      const hold = holdResult.data;
      setCreatedHold(true);
      setHoldAttempted(false);
      sessionStorage.removeItem(holdAttemptedKey);
      setServerTotal(hold.totalAmount);
      if (hold.expiresAtUtc) {
        const remaining = Math.max(
          0,
          Math.floor((Date.parse(hold.expiresAtUtc) - Date.now()) / 1000),
        );
        setTimeLeft(remaining);
      }
      if (typeof window !== "undefined" && !existingHoldId) {
        const url = new URL(window.location.href);
        url.searchParams.set("holdId", hold.id);
        window.history.replaceState(null, "", url.toString());
      }
      const orderKey =
        sessionStorage.getItem(`tixflow-order-key-${hold.id}`) ?? crypto.randomUUID();
      sessionStorage.setItem(`tixflow-order-key-${hold.id}`, orderKey);
      const orderResult = await api<{
        data: { id: string; version: number; totalAmount: number };
      }>(`/api/v1/holds/${hold.id}/checkout`, {
        method: "POST",
        headers: {
          "Idempotency-Key": orderKey,
          "X-Expected-Version": String(hold.version),
        },
      });
      const order = orderResult.data;
      const paymentKey =
        sessionStorage.getItem(`tixflow-payment-key-${order.id}`) ?? crypto.randomUUID();
      sessionStorage.setItem(`tixflow-payment-key-${order.id}`, paymentKey);
      const paymentResult = await api<{ data: { id: string } }>(
        `/api/v1/orders/${order.id}/payments/mock`,
        {
          method: "POST",
          headers: {
            "Idempotency-Key": paymentKey,
            "X-Expected-Version": String(order.version),
          },
          body: JSON.stringify({ outcome: mockOutcome }),
        },
      );
      for (let attempt = 0; attempt < 30; attempt++) {
        const current = await api<{
          data: { status: string; failureReason?: string };
        }>(`/api/v1/payments/${paymentResult.data.id}`);
        if (current.data.status !== "Pending") {
          if (current.data.status !== "Succeeded") {
            sessionStorage.removeItem(`tixflow-payment-key-${order.id}`);
            throw new Error(current.data.failureReason ?? "Payment was not successful.");
          }
          sessionStorage.removeItem(holdStorageKey);
          sessionStorage.removeItem(holdAttemptedKey);
          router.push(
            `/checkout/success?event=${encodeURIComponent(event.slug)}&orderId=${order.id}`,
          );
          return;
        }
        await new Promise((resolve) => window.setTimeout(resolve, 300));
      }
      router.push(
        `/checkout/success?event=${encodeURIComponent(event.slug)}&orderId=${order.id}`,
      );
    } catch (cause) {
      if (
        cause instanceof ApiError &&
        [
          "WAITING_ROOM_REQUIRED",
          "ADMISSION_INVALID",
          "ADMISSION_EXPIRED",
          "ADMISSION_INTENT_CONFLICT",
        ].includes(cause.code ?? "")
      ) {
        sessionStorage.removeItem(holdAttemptedKey);
        setHoldAttempted(false);
        waitingRoom.retry();
      }
      setCheckoutError(cause instanceof Error ? cause.message : "Unable to complete payment.");
    } finally {
      setSubmitting(false);
    }
  }

  const dismissCheckoutError = useCallback(() => {
    setCheckoutError(undefined);
    if (existingHoldId) {
      const url = new URL(window.location.href);
      url.searchParams.delete("holdId");
      window.location.href = url.toString();
    }
  }, [existingHoldId]);

  return {
    payment,
    setPayment,
    mockOutcome,
    setMockOutcome,
    submitting,
    checkoutError,
    dismissCheckoutError,
    hasActiveHold: Boolean(existingHoldId || createdHold),
    waitingRoom,
    attendee,
    updateAttendee,
    profileLoading,
    isPrefilledFromAccount,
    phoneDiffersFromAccount,
    savedPhone,
    savePhoneToAccount,
    setSavePhoneToAccount,
    currency,
    cartLines,
    appliedPromoRule,
    discountAmount,
    isVatExclusive,
    vatRate,
    exclusiveVatAmount,
    displayedTotal,
    isFreeRegistration,
    timeFormatted,
    waitingForTurn,
    submitDisabled,
    completeOrder,
  };
}
