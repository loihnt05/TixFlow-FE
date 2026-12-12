"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  CalendarDays,
  CircleDollarSign,
  Plus,
  RefreshCw,
  Ticket,
  Users,
} from "lucide-react";
import { ApiError, useApi } from "@/lib/api";
import { ErrorState } from "@/components/states/error-state";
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
  ORGANIZER_NAV,
  RANGE_OPTIONS,
  messageOf,
  type CheckInFeedback,
  type CheckInParams,
  type OrganizerSessionOption,
} from "./organizer-helpers";
import {
  EventRows,
  OrganizerContentSkeleton,
  SalesChart,
} from "./organizer-shared";
import { OrganizerOverviewSection } from "./organizer-overview-section";
import { OrganizerEventsSection } from "./organizer-events-section";
import { OrganizerOrdersSection } from "./organizer-orders-section";
import { OrganizerAttendeesSection } from "./organizer-attendees-section";

export function OrganizerView({
  section = "overview",
  eventSlug,
}: {
  section?: string;
  eventSlug?: string;
}) {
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

  const effectiveEventFilter = eventSlug ?? (selectedEventFilter !== "all" ? selectedEventFilter : undefined);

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
      const allSessions = eventData.flatMap((ev) =>
        ev.sessions.map((s) => ({ ...s, eventTitle: ev.name, eventSlug: ev.slug })),
      );
      const eligibleSessions = effectiveEventFilter
        ? allSessions.filter((s) =>
            s.eventSlug.toLowerCase() === effectiveEventFilter.toLowerCase() ||
            s.eventId.toLowerCase() === effectiveEventFilter.toLowerCase())
        : allSessions;
      setManualSessionId((current) =>
        eligibleSessions.some((session) => session.id === current)
          ? current : (eligibleSessions[0]?.id ?? ""));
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
            message: "Check-in đã được lưu, nhưng chưa tải lại được danh sách. Hãy bấm làm mới để đối chiếu trạng thái từ cơ sở dữ liệu.",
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

  const ready = !loading && !error;
  const activeTitle = eventSlug
    ? activeEvent
      ? `Attendees · ${activeEvent.title}`
      : `Event attendees (${eventSlug})`
    : ORGANIZER_NAV.find((item) => item.key === section)?.title ?? "Overview";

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
        if (orderStatusFilter !== "all" && order.status.toLowerCase() !== orderStatusFilter.toLowerCase()) {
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

  const stats = [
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
  ];

  return (
    <main className="page-shell bg-[#f8f9fb]">
      <div className="container grid gap-6 py-6 lg:grid-cols-[230px_1fr] lg:py-8">
        <aside className="h-fit rounded-2xl border border-slate-100 bg-white p-3">
          <Link href="/organizer" className="mb-4 flex items-center gap-3 rounded-xl p-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-white">
              <BarChart3 size={19} />
            </span>
            <span>
              <span className="block text-sm font-extrabold">Organizer</span>
              <span className="mt-1 block text-[10px] text-slate-500">
                {profile?.name ?? "Workspace"}
              </span>
            </span>
          </Link>
          <Link href="/organizer/events/create" className="button-primary mb-4 w-full">
            <Plus size={15} />
            Create event
          </Link>
          <nav className="space-y-1" aria-label="Organizer navigation">
            {ORGANIZER_NAV.map(({ key, title, href, Icon }) => (
              <Link
                key={key}
                href={href}
                aria-current={section === key && !eventSlug ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                  section === key && !eventSlug
                    ? "bg-orange-50 text-[#df623b]"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon size={16} />
                {title}
              </Link>
            ))}
          </nav>
        </aside>

        <section className="min-w-0">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Organizer workspace · {VIETNAM_TIME_ZONE} (GMT+7)</p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight">{activeTitle}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>
                {new Intl.DateTimeFormat("vi-VN", {
                  timeZone: VIETNAM_TIME_ZONE,
                  dateStyle: "full",
                }).format(new Date())}
              </span>
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw size={13} />
                Làm mới
              </button>
            </div>
          </div>

          {!loading && !profile && section !== "settings" && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900">
              <div className="flex items-center gap-2.5">
                <AlertCircle size={16} className="shrink-0 text-amber-600" />
                <span>
                  Tài khoản Organizer của bạn chưa khởi tạo hồ sơ Nhà tổ chức. Hãy tạo hồ sơ trong mục Settings trước khi tạo sự kiện mới.
                </span>
              </div>
              <Link href="/organizer/settings" className="font-bold text-[#e7653c] underline">
                Thiết lập hồ sơ →
              </Link>
            </div>
          )}

          {error && (
            <div className="mb-5">
              <ErrorState
                compact
                title="Không thể tải dữ liệu quản trị"
                message={error}
                homeHref="/organizer"
                homeLabel="Về trang tổng quan"
                onRetry={() => {
                  setError(undefined);
                  setReloadKey((key) => key + 1);
                }}
              />
            </div>
          )}

          {loading && !error && <OrganizerContentSkeleton />}

          {ready && section === "overview" && (
            <OrganizerOverviewSection
              stats={stats}
              analytics={analytics}
              orders={orders}
              events={events}
              eventBreakdownMap={eventBreakdownMap}
              rangeDays={rangeDays}
              onRangeDaysChange={setRangeDays}
            />
          )}

          {ready && section === "events" && (
            <OrganizerEventsSection
              query={query}
              onQueryChange={setQuery}
              status={status}
              onStatusChange={setStatus}
              events={filteredEvents}
              eventBreakdownMap={eventBreakdownMap}
              onAction={async (action, event) => {
                setError(undefined);
                try {
                  if (action === "delete") {
                    if (!window.confirm(`Delete “${event.title}”?`)) return;
                    await api<void>(
                      `/api/v1/management/events/${event.id}?version=${event.version}`,
                      { method: "DELETE" },
                    );
                  } else if (action === "publish") {
                    await api<ManagedEventDto>(
                      `/api/v1/management/events/${event.id}/publish`,
                      {
                        method: "POST",
                        body: JSON.stringify({ version: event.version }),
                      },
                    );
                  } else if (action === "cancel") {
                    if (!window.confirm(`Cancel “${event.title}”?`)) return;
                    await api<ManagedEventDto>(
                      `/api/v1/management/events/${event.id}/cancellations`,
                      {
                        method: "POST",
                        body: JSON.stringify({
                          version: event.version,
                          reason: "Cancelled from organizer dashboard",
                        }),
                      },
                    );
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
                    await api<ManagedSession>(
                      `/api/v1/management/events/${copy.id}/sessions`,
                      {
                        method: "POST",
                        body: JSON.stringify({
                          name: "Main session",
                          startsAtUtc: event.startDate,
                          endsAtUtc: event.endDate,
                        }),
                      },
                    );
                  }
                  await loadWorkspaceData();
                } catch (cause) {
                  setError(messageOf(cause));
                }
              }}
            />
          )}

          {ready && section === "orders" && (
            <OrganizerOrdersSection
              query={query}
              onQueryChange={setQuery}
              selectedEventFilter={selectedEventFilter}
              onSelectedEventFilterChange={setSelectedEventFilter}
              orderStatusFilter={orderStatusFilter}
              onOrderStatusFilterChange={setOrderStatusFilter}
              events={events}
              totalOrdersCount={orders.length}
              filteredOrders={filteredOrders}
            />
          )}

          {ready && section === "attendees" && (
            <OrganizerAttendeesSection
              eventSlug={eventSlug}
              activeEvent={activeEvent}
              events={events}
              allSessions={allSessions}
              filteredAttendees={filteredAttendees}
              selectedEventFilter={selectedEventFilter}
              onSelectedEventFilterChange={setSelectedEventFilter}
              attendeeSearch={attendeeSearch}
              onAttendeeSearchChange={setAttendeeSearch}
              pendingTicketIds={pendingTicketIds}
              checkInFeedback={checkInFeedback}
              onCheckInFeedbackChange={setCheckInFeedback}
              manualSessionId={manualSessionId}
              onManualSessionIdChange={setManualSessionId}
              manualCodeOrQr={manualCodeOrQr}
              onManualCodeOrQrChange={setManualCodeOrQr}
              manualReason={manualReason}
              onManualReasonChange={setManualReason}
              bypassWindow={bypassWindow}
              onBypassWindowChange={setBypassWindow}
              manualSubmitting={manualSubmitting}
              onManualSubmittingChange={setManualSubmitting}
              onPerformCheckIn={performCheckIn}
            />
          )}

          {ready && section === "analytics" && (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {RANGE_OPTIONS.map((item) => (
                    <button
                      key={item.days}
                      type="button"
                      onClick={() => setRangeDays(item.days)}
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
                  onChange={(e) => setSelectedEventFilter(e.target.value)}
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
          )}

          {ready && section === "settings" && (
            <section className="rounded-2xl border border-slate-100 bg-white p-5">
              <h2 className="text-sm font-extrabold">Hồ sơ Nhà tổ chức (Organizer Profile)</h2>
              <p className="mt-1 text-xs text-slate-500">
                Thông tin này được hiển thị trên trang chi tiết sự kiện và danh sách đối tác.
              </p>
              {profileSavedMessage && (
                <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
                  {profileSavedMessage}
                </p>
              )}
              <div className="mt-5 grid max-w-xl gap-4 sm:grid-cols-2">
                <label className="text-xs font-bold">
                  Tên đơn vị tổ chức
                  <input
                    value={profileName}
                    onChange={(event) => setProfileName(event.target.value)}
                    className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
                  />
                </label>
                <label className="text-xs font-bold">
                  Email liên hệ
                  <input
                    type="email"
                    value={profileEmail}
                    onChange={(event) => setProfileEmail(event.target.value)}
                    className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
                  />
                </label>
                <label className="text-xs font-bold sm:col-span-2">
                  Giới thiệu
                  <input
                    value={profileDescription}
                    onChange={(event) => setProfileDescription(event.target.value)}
                    className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
                  />
                </label>
              </div>
              <button
                type="button"
                className="button-primary mt-5"
                onClick={async () => {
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
                }}
              >
                Lưu hồ sơ
              </button>
            </section>
          )}
        </section>
      </div>
    </main>
  );
}
