"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, CircleDollarSign, Ticket, Users } from "lucide-react";
import { ApiError, useApi } from "@/lib/api";
import {
  formatVietnamDateTime,
  formatVndCurrency,
  toManagedEvent,
  VIETNAM_TIME_ZONE,
  type EventSalesSummaryDto,
  type ManagedAnalyticsDto,
  type ManagedAttendeeDto,
  type ManagedEvent,
  type ManagedEventDto,
  type ManagedOrderDto,
  type ManagedSession,
  type OrganizerProfile,
} from "@/lib/catalog";
import {
  messageOf,
  type CheckInFeedback,
  type CheckInParams,
  type OrganizerSessionOption,
} from "./organizer-helpers";

export type OrganizerEventAction = "delete" | "publish" | "cancel" | "duplicate";

export function useOrganizerWorkspace(eventSlug?: string) {
  const api = useApi();
  const [events, setEvents] = useState<ManagedEvent[]>([]);
  const [rawEvents, setRawEvents] = useState<ManagedEventDto[]>([]);
  const [orders, setOrders] = useState<ManagedOrderDto[]>([]);
  const [attendees, setAttendees] = useState<ManagedAttendeeDto[]>([]);
  const [analytics, setAnalytics] = useState<ManagedAnalyticsDto | null>(null);
  const [profile, setProfile] = useState<OrganizerProfile>();
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profileDescription, setProfileDescription] = useState("");
  const [profileSavedMessage, setProfileSavedMessage] = useState<string>();

  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [attendeeSearch, setAttendeeSearch] = useState("");
  const [selectedEventFilter, setSelectedEventFilter] = useState<string>(eventSlug ?? "all");
  const [rangeDays, setRangeDays] = useState<number>(14);

  // Check-in states (APP-22)
  const [pendingTicketIds, setPendingTicketIds] = useState<string[]>([]);
  const [checkInFeedback, setCheckInFeedback] = useState<CheckInFeedback | null>(null);
  const [manualSessionId, setManualSessionId] = useState<string>("");
  const [manualCodeOrQr, setManualCodeOrQr] = useState<string>("");
  const [manualReason, setManualReason] = useState<string>("Xác thực check-in tại cổng sự kiện");
  const [bypassWindow, setBypassWindow] = useState<boolean>(false);
  const [manualSubmitting, setManualSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (eventSlug) {
      setSelectedEventFilter(eventSlug);
    }
  }, [eventSlug]);

  const effectiveEventFilter =
    eventSlug ?? (selectedEventFilter !== "all" ? selectedEventFilter : undefined);

  const loadWorkspaceData = useCallback(
    async (signal?: AbortSignal) => {
      const eventParam = effectiveEventFilter
        ? `eventSlug=${encodeURIComponent(effectiveEventFilter)}`
        : "";
      const ordersUrl = eventParam
        ? `/api/v1/management/orders?${eventParam}`
        : "/api/v1/management/orders";
      const attendeesUrl = eventParam
        ? `/api/v1/management/attendees?${eventParam}`
        : "/api/v1/management/attendees";
      const analyticsUrl = `/api/v1/management/analytics?days=${rangeDays}${
        eventParam ? `&${eventParam}` : ""
      }`;

      const [eventData, orderData, attendeeData, analyticsData] = await Promise.all([
        api<ManagedEventDto[]>("/api/v1/management/events", signal),
        api<ManagedOrderDto[]>(ordersUrl, signal),
        api<ManagedAttendeeDto[]>(attendeesUrl, signal),
        api<ManagedAnalyticsDto>(analyticsUrl, signal),
      ]);

      setRawEvents(eventData);
      setEvents(eventData.map(toManagedEvent));
      setOrders(orderData);
      setAttendees(attendeeData);
      setAnalytics(analyticsData);

      // Keep manual check-in scoped to the event currently shown in the workspace.
      const allSessionsList = eventData.flatMap((ev) =>
        ev.sessions.map((s) => ({ ...s, eventTitle: ev.name, eventSlug: ev.slug })),
      );
      const eligibleSessions = effectiveEventFilter
        ? allSessionsList.filter(
            (s) =>
              s.eventSlug.toLowerCase() === effectiveEventFilter.toLowerCase() ||
              s.eventId.toLowerCase() === effectiveEventFilter.toLowerCase(),
          )
        : allSessionsList;
      setManualSessionId((current) =>
        eligibleSessions.some((session) => session.id === current)
          ? current
          : (eligibleSessions[0]?.id ?? ""),
      );
    },
    [api, effectiveEventFilter, rangeDays],
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(undefined);

    void loadWorkspaceData(controller.signal)
      .catch((cause) => {
        if (!controller.signal.aborted) setError(messageOf(cause));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    void api<OrganizerProfile>("/api/v1/management/organizers/me", controller.signal)
      .then((item) => {
        setProfile(item);
        setProfileName(item.name);
        setProfileEmail(item.contactEmail);
        setProfileDescription(item.description);
      })
      .catch((cause) => {
        if (!(cause instanceof ApiError && cause.status === 404) && !controller.signal.aborted) {
          setError(messageOf(cause));
        }
      });

    return () => controller.abort();
  }, [api, loadWorkspaceData, reloadKey]);

  const activeEvent = useMemo(() => {
    if (!effectiveEventFilter) return undefined;
    const norm = effectiveEventFilter.toLowerCase();
    return events.find(
      (ev) => ev.slug.toLowerCase() === norm || ev.id.toLowerCase() === norm,
    );
  }, [effectiveEventFilter, events]);

  const allSessions = useMemo<OrganizerSessionOption[]>(
    () =>
      rawEvents.flatMap((ev) =>
        ev.sessions.map((session) => ({
          id: session.id,
          eventId: ev.id,
          eventSlug: ev.slug,
          eventTitle: ev.name,
          sessionName: session.name,
          startsAtUtc: session.startsAtUtc,
          endsAtUtc: session.endsAtUtc,
        })),
      ),
    [rawEvents],
  );

  const performCheckIn = useCallback(
    async (params: CheckInParams) => {
      const trackingId = params.ticketId ?? params.ticketCode ?? params.qrToken ?? "manual";
      setPendingTicketIds((prev) => (prev.includes(trackingId) ? prev : [...prev, trackingId]));
      setCheckInFeedback(null);

      try {
        const idempotencyKey =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `checkin-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

        const payload: Record<string, unknown> = {
          eventSessionId: params.eventSessionId,
          reason: params.reason.trim() || "Organizer dashboard check-in",
          bypassWindow: params.bypassWindow,
        };
        if (params.qrToken) {
          payload.qrToken = params.qrToken.trim();
        } else if (params.ticketCode) {
          payload.ticketCode = params.ticketCode.trim().toUpperCase();
        }

        const result = await api<{
          data: { ticketId: string; status: string; checkedInAtUtc: string };
        }>("/api/v1/check-ins", {
          method: "POST",
          headers: {
            "Idempotency-Key": idempotencyKey,
          },
          body: JSON.stringify(payload),
        });

        const checkedInAt = result.data.checkedInAtUtc;
        const checkedTicketId = result.data.ticketId;

        setAttendees((current) =>
          current.map((item) =>
            item.ticketId === checkedTicketId
              ? { ...item, status: "Used", checkedInAtUtc: checkedInAt }
              : item,
          ),
        );

        setCheckInFeedback({
          type: "success",
          message: `Check-in thành công vé ${params.ticketCode ?? checkedTicketId} lúc ${formatVietnamDateTime(
            checkedInAt,
          )} (${VIETNAM_TIME_ZONE}). Đã lưu vào cơ sở dữ liệu.`,
        });

        try {
          await loadWorkspaceData();
        } catch {
          setCheckInFeedback({
            type: "warning",
            message:
              "Check-in đã được lưu, nhưng chưa tải lại được danh sách. Hãy bấm làm mới để đối chiếu trạng thái từ cơ sở dữ liệu.",
          });
        }
      } catch (cause) {
        if (cause instanceof ApiError) {
          const code = cause.code ?? `HTTP_${cause.status}`;
          if (code === "TICKET_ALREADY_USED") {
            setCheckInFeedback({
              type: "warning",
              code,
              message:
                "Vé này đã được check-in trước đó (TICKET_ALREADY_USED). Hệ thống từ chối check-in trùng lặp.",
            });
          } else if (code === "CHECK_IN_WINDOW_CLOSED") {
            setCheckInFeedback({
              type: "error",
              code,
              message:
                "Ngoài khung giờ check-in của phiên sự kiện (CHECK_IN_WINDOW_CLOSED: chỉ mở từ 60 phút trước giờ bắt đầu đến khi kết thúc phiên). Nếu đang chạy demo/kiểm thử sớm, hãy bật tùy chọn 'Cho phép check-in ngoài khung giờ phiên' bên dưới.",
            });
          } else if (code === "TICKET_INVALID") {
            setCheckInFeedback({
              type: "error",
              code,
              message:
                "Vé không hợp lệ để check-in (TICKET_INVALID: đơn hàng chưa Paid, vé đã hủy hoặc sự kiện chưa Published).",
            });
          } else if (code === "REASON_REQUIRED") {
            setCheckInFeedback({
              type: "error",
              code,
              message: "Vui lòng nhập lý do check-in thủ công (REASON_REQUIRED).",
            });
          } else {
            setCheckInFeedback({
              type: "error",
              code,
              message: `${cause.message} (${code})`,
            });
          }
        } else {
          setCheckInFeedback({
            type: "error",
            message: messageOf(cause),
          });
        }
      } finally {
        setPendingTicketIds((prev) => prev.filter((id) => id !== trackingId));
      }
    },
    [api, loadWorkspaceData],
  );

  const handleEventAction = useCallback(
    async (action: OrganizerEventAction, event: ManagedEvent) => {
      setError(undefined);
      try {
        if (action === "delete") {
          if (!window.confirm(`Delete “${event.title}”?`)) return;
          await api<void>(
            `/api/v1/management/events/${event.id}?version=${event.version}`,
            { method: "DELETE" },
          );
        } else if (action === "publish") {
          await api<ManagedEventDto>(`/api/v1/management/events/${event.id}/publish`, {
            method: "POST",
            body: JSON.stringify({ version: event.version }),
          });
        } else if (action === "cancel") {
          if (!window.confirm(`Cancel “${event.title}”?`)) return;
          await api<ManagedEventDto>(`/api/v1/management/events/${event.id}/cancellations`, {
            method: "POST",
            body: JSON.stringify({
              version: event.version,
              reason: "Cancelled from organizer dashboard",
            }),
          });
        } else {
          const copy = await api<ManagedEventDto>("/api/v1/management/events", {
            method: "POST",
            body: JSON.stringify({
              name: `${event.title} (Copy)`,
              description: event.description,
              category: event.category,
              venueId: event.venueId,
              saleStartsAtUtc: new Date().toISOString(),
              saleEndsAtUtc: event.startDate,
            }),
          });
          await api<ManagedSession>(`/api/v1/management/events/${copy.id}/sessions`, {
            method: "POST",
            body: JSON.stringify({
              name: "Main session",
              startsAtUtc: event.startDate,
              endsAtUtc: event.endDate,
            }),
          });
        }
        await loadWorkspaceData();
      } catch (cause) {
        setError(messageOf(cause));
      }
    },
    [api, loadWorkspaceData],
  );

  const handleSaveProfile = useCallback(async () => {
    setError(undefined);
    setProfileSavedMessage(undefined);
    try {
      const saved = await api<OrganizerProfile>("/api/v1/management/organizers/me", {
        method: profile ? "PUT" : "POST",
        body: JSON.stringify({
          name: profileName,
          description: profileDescription,
          contactEmail: profileEmail,
        }),
      });
      setProfile(saved);
      setProfileSavedMessage("Đã lưu hồ sơ Nhà tổ chức thành công.");
    } catch (cause) {
      setError(messageOf(cause));
    }
  }, [api, profile, profileDescription, profileEmail, profileName]);

  const refreshWorkspace = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  const retryWorkspace = useCallback(() => {
    setError(undefined);
    setReloadKey((k) => k + 1);
  }, []);

  const filteredEvents = useMemo(
    () =>
      events.filter(
        (event) =>
          event.title.toLowerCase().includes(query.toLowerCase()) &&
          (status === "all" || event.status === status),
      ),
    [events, query, status],
  );

  const filteredOrders = useMemo(
    () =>
      orders.filter((order) => {
        if (
          orderStatusFilter !== "all" &&
          order.status.toLowerCase() !== orderStatusFilter.toLowerCase()
        ) {
          return false;
        }
        if (!query.trim()) return true;
        const q = query.trim().toLowerCase();
        return (
          order.orderNumber.toLowerCase().includes(q) ||
          order.eventTitle.toLowerCase().includes(q) ||
          order.buyerName.toLowerCase().includes(q) ||
          order.buyerEmail.toLowerCase().includes(q)
        );
      }),
    [orders, orderStatusFilter, query],
  );

  const filteredAttendees = useMemo(
    () =>
      attendees.filter((item) => {
        if (!attendeeSearch.trim()) return true;
        const q = attendeeSearch.trim().toLowerCase();
        return (
          item.attendeeName.toLowerCase().includes(q) ||
          item.attendeeEmail.toLowerCase().includes(q) ||
          item.ticketCode.toLowerCase().includes(q) ||
          item.orderNumber.toLowerCase().includes(q) ||
          item.eventTitle.toLowerCase().includes(q)
        );
      }),
    [attendees, attendeeSearch],
  );

  const eventBreakdownMap = useMemo(() => {
    const map = new Map<string, EventSalesSummaryDto>();
    for (const item of analytics?.eventBreakdown ?? []) {
      map.set(item.eventId, item);
    }
    return map;
  }, [analytics]);

  const paidRevenue = analytics?.totalPaidRevenue ?? 0;
  const paidTicketsSold = analytics?.totalTicketsSold ?? 0;
  const paidOrdersCount = analytics?.totalPaidOrdersCount ?? 0;
  const checkedInCount = analytics?.totalCheckedInCount ?? 0;
  const issuedTicketsCount = analytics?.totalIssuedTicketsCount ?? 0;

  const stats = useMemo(
    () => [
      {
        title: "Sự kiện quản lý",
        value: String(events.length),
        delta: `${events.filter((e) => e.status === "published").length} Published · ${
          events.filter((e) => e.status === "draft").length
        } Draft`,
        Icon: CalendarDays,
      },
      {
        title: "Vé đã bán (Paid)",
        value: paidTicketsSold.toLocaleString("vi-VN"),
        delta: `${paidOrdersCount.toLocaleString("vi-VN")} đơn Paid hợp lệ`,
        Icon: Ticket,
      },
      {
        title: "Doanh thu thực (Paid)",
        value: formatVndCurrency(paidRevenue),
        delta: `Loại trừ ${
          (analytics?.cancelledOrdersCount ?? 0) +
          (analytics?.expiredOrdersCount ?? 0) +
          (analytics?.refundedOrdersCount ?? 0)
        } đơn hủy/hết hạn`,
        Icon: CircleDollarSign,
      },
      {
        title: "Khách đã Check-in",
        value: `${checkedInCount.toLocaleString("vi-VN")} / ${issuedTicketsCount.toLocaleString("vi-VN")}`,
        delta: "Vé trạng thái Used / Tổng vé đã phát",
        Icon: Users,
      },
    ],
    [analytics, checkedInCount, events, issuedTicketsCount, paidOrdersCount, paidRevenue, paidTicketsSold],
  );

  return {
    events,
    orders,
    analytics,
    profile,
    profileName,
    setProfileName,
    profileEmail,
    setProfileEmail,
    profileDescription,
    setProfileDescription,
    profileSavedMessage,
    error,
    loading,
    ready: !loading && !error,
    query,
    setQuery,
    status,
    setStatus,
    orderStatusFilter,
    setOrderStatusFilter,
    attendeeSearch,
    setAttendeeSearch,
    selectedEventFilter,
    setSelectedEventFilter,
    rangeDays,
    setRangeDays,
    pendingTicketIds,
    checkInFeedback,
    setCheckInFeedback,
    manualSessionId,
    setManualSessionId,
    manualCodeOrQr,
    setManualCodeOrQr,
    manualReason,
    setManualReason,
    bypassWindow,
    setBypassWindow,
    manualSubmitting,
    setManualSubmitting,
    activeEvent,
    allSessions,
    filteredEvents,
    filteredOrders,
    filteredAttendees,
    eventBreakdownMap,
    paidRevenue,
    paidTicketsSold,
    paidOrdersCount,
    checkedInCount,
    issuedTicketsCount,
    stats,
    performCheckIn,
    handleEventAction,
    handleSaveProfile,
    refreshWorkspace,
    retryWorkspace,
  };
}
