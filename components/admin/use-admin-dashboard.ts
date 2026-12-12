"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, useApi } from "@/lib/api";
import {
  toManagedEvent,
  type EventSalesSummaryDto,
  type ManagedAnalyticsDto,
  type ManagedAttendeeDto,
  type ManagedEvent,
  type ManagedEventDto,
  type ManagedOrderDto,
  type ManagedUserDto,
  type OrganizerProfile,
} from "@/lib/catalog";

export type AdminTab = "overview" | "organizers" | "events" | "orders" | "attendees" | "users";

export interface AdminNotice {
  type: "success" | "error";
  text: string;
}

export function useAdminDashboard() {
  const api = useApi();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [organizers, setOrganizers] = useState<OrganizerProfile[]>([]);
  const [events, setEvents] = useState<ManagedEvent[]>([]);
  const [orders, setOrders] = useState<ManagedOrderDto[]>([]);
  const [attendees, setAttendees] = useState<ManagedAttendeeDto[]>([]);
  const [users, setUsers] = useState<ManagedUserDto[]>([]);
  const [analytics, setAnalytics] = useState<ManagedAnalyticsDto | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<AdminNotice | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [eventStatusFilter, setEventStatusFilter] = useState("all");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");

  // Organizer Create / Edit form
  const [editingOrganizerId, setEditingOrganizerId] = useState<string | null>(null);
  const [orgOwnerUserId, setOrgOwnerUserId] = useState("");
  const [orgName, setOrgName] = useState("");
  const [orgSlug, setOrgSlug] = useState("");
  const [orgEmail, setOrgEmail] = useState("");
  const [orgDescription, setOrgDescription] = useState("");
  const [savingOrganizer, setSavingOrganizer] = useState(false);

  // Admin Check-in states
  const [pendingTicketIds, setPendingTicketIds] = useState<string[]>([]);
  const [bypassWindow, setBypassWindow] = useState<boolean>(false);

  const loadAll = useCallback(
    async (signal?: AbortSignal) => {
      const [orgData, eventData, orderData, attendeeData, analyticsData, userData] =
        await Promise.all([
          api<OrganizerProfile[]>("/api/v1/management/organizers", signal),
          api<ManagedEventDto[]>("/api/v1/management/events", signal),
          api<ManagedOrderDto[]>("/api/v1/management/orders", signal),
          api<ManagedAttendeeDto[]>("/api/v1/management/attendees", signal),
          api<ManagedAnalyticsDto>("/api/v1/management/analytics?days=14", signal),
          api<ManagedUserDto[]>("/api/v1/management/users", signal),
        ]);

      setOrganizers(orgData);
      setEvents(eventData.map(toManagedEvent));
      setOrders(orderData);
      setAttendees(attendeeData);
      setAnalytics(analyticsData);
      setUsers(userData);
    },
    [api],
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(undefined);

    void loadAll(controller.signal)
      .catch((cause) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Không thể tải dữ liệu quản trị.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [loadAll, reloadKey]);

  const organizerUsersWithoutProfile = useMemo(() => {
    const ownedUserIds = new Set(organizers.map((o) => o.ownerUserId));
    return users.filter(
      (u) => u.role.toLowerCase() === "organizer" && !ownedUserIds.has(u.id),
    );
  }, [organizers, users]);

  const eventBreakdownMap = useMemo(() => {
    const map = new Map<string, EventSalesSummaryDto>();
    for (const item of analytics?.eventBreakdown ?? []) {
      map.set(item.eventId, item);
    }
    return map;
  }, [analytics]);

  const filteredEvents = useMemo(
    () =>
      events.filter((ev) => {
        if (eventStatusFilter !== "all" && ev.status !== eventStatusFilter) return false;
        if (!searchQuery.trim()) return true;
        const q = searchQuery.trim().toLowerCase();
        return (
          ev.title.toLowerCase().includes(q) ||
          ev.slug.toLowerCase().includes(q) ||
          ev.organizer.name.toLowerCase().includes(q)
        );
      }),
    [events, eventStatusFilter, searchQuery],
  );

  const filteredOrders = useMemo(
    () =>
      orders.filter((ord) => {
        if (
          orderStatusFilter !== "all" &&
          ord.status.toLowerCase() !== orderStatusFilter.toLowerCase()
        ) {
          return false;
        }
        if (!searchQuery.trim()) return true;
        const q = searchQuery.trim().toLowerCase();
        return (
          ord.orderNumber.toLowerCase().includes(q) ||
          ord.eventTitle.toLowerCase().includes(q) ||
          ord.buyerName.toLowerCase().includes(q) ||
          ord.buyerEmail.toLowerCase().includes(q)
        );
      }),
    [orders, orderStatusFilter, searchQuery],
  );

  const filteredAttendees = useMemo(
    () =>
      attendees.filter((att) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.trim().toLowerCase();
        return (
          att.ticketCode.toLowerCase().includes(q) ||
          att.attendeeName.toLowerCase().includes(q) ||
          att.attendeeEmail.toLowerCase().includes(q) ||
          att.eventTitle.toLowerCase().includes(q) ||
          att.orderNumber.toLowerCase().includes(q)
        );
      }),
    [attendees, searchQuery],
  );

  const handleSaveOrganizer = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSavingOrganizer(true);

    try {
      if (editingOrganizerId) {
        await api<OrganizerProfile>(`/api/v1/management/organizers/${editingOrganizerId}`, {
          method: "PUT",
          body: JSON.stringify({
            name: orgName.trim(),
            slug: orgSlug.trim() || undefined,
            description: orgDescription.trim(),
            contactEmail: orgEmail.trim(),
          }),
        });
        setNotice({ type: "success", text: `Đã cập nhật Nhà tổ chức "${orgName}".` });
      } else {
        if (!orgOwnerUserId.trim()) {
          setNotice({
            type: "error",
            text: "Vui lòng chọn hoặc nhập User ID có vai trò Organizer.",
          });
          setSavingOrganizer(false);
          return;
        }
        await api<OrganizerProfile>("/api/v1/management/organizers", {
          method: "POST",
          body: JSON.stringify({
            ownerUserId: orgOwnerUserId.trim(),
            profile: {
              name: orgName.trim(),
              slug: orgSlug.trim() || undefined,
              description: orgDescription.trim(),
              contactEmail: orgEmail.trim(),
            },
          }),
        });
        setNotice({ type: "success", text: `Đã tạo hồ sơ Nhà tổ chức "${orgName}".` });
      }

      setEditingOrganizerId(null);
      setOrgOwnerUserId("");
      setOrgName("");
      setOrgSlug("");
      setOrgEmail("");
      setOrgDescription("");
      await loadAll();
    } catch (cause) {
      setNotice({
        type: "error",
        text: cause instanceof Error ? cause.message : "Không thể lưu hồ sơ Nhà tổ chức.",
      });
    } finally {
      setSavingOrganizer(false);
    }
  };

  const handleDeleteOrganizer = async (org: OrganizerProfile) => {
    if (!window.confirm(`Xóa hồ sơ Nhà tổ chức "${org.name}"?`)) return;
    setNotice(null);
    try {
      await api<void>(`/api/v1/management/organizers/${org.id}`, { method: "DELETE" });
      setNotice({ type: "success", text: `Đã xóa Nhà tổ chức "${org.name}".` });
      await loadAll();
    } catch (cause) {
      setNotice({
        type: "error",
        text: cause instanceof Error ? cause.message : "Không thể xóa Nhà tổ chức.",
      });
    }
  };

  const handleEventLifecycle = async (
    action: "publish" | "cancel" | "complete" | "delete",
    ev: ManagedEvent,
  ) => {
    setNotice(null);
    try {
      if (action === "publish") {
        await api<ManagedEventDto>(`/api/v1/management/events/${ev.id}/publish`, {
          method: "POST",
          body: JSON.stringify({ version: ev.version }),
        });
        setNotice({ type: "success", text: `Đã duyệt & xuất bản sự kiện "${ev.title}".` });
      } else if (action === "cancel") {
        const reason = window.prompt(
          `Nhập lý do hủy sự kiện "${ev.title}":`,
          "Hủy bởi Quản trị viên hệ thống (Admin)",
        );
        if (!reason) return;
        await api<ManagedEventDto>(`/api/v1/management/events/${ev.id}/cancellations`, {
          method: "POST",
          body: JSON.stringify({ version: ev.version, reason }),
        });
        setNotice({ type: "success", text: `Đã chuyển sự kiện "${ev.title}" sang Cancelled.` });
      } else if (action === "complete") {
        await api<ManagedEventDto>(`/api/v1/management/events/${ev.id}/complete`, {
          method: "POST",
          body: JSON.stringify({ version: ev.version }),
        });
        setNotice({ type: "success", text: `Đã đánh dấu hoàn tất sự kiện "${ev.title}".` });
      } else if (action === "delete") {
        if (!window.confirm(`Xóa sự kiện nháp "${ev.title}"?`)) return;
        await api<void>(`/api/v1/management/events/${ev.id}?version=${ev.version}`, {
          method: "DELETE",
        });
        setNotice({ type: "success", text: `Đã xóa sự kiện "${ev.title}".` });
      }
      await loadAll();
    } catch (cause) {
      setNotice({
        type: "error",
        text: cause instanceof Error ? cause.message : "Thao tác sự kiện thất bại.",
      });
    }
  };

  const handleAdminCheckIn = async (attendee: ManagedAttendeeDto) => {
    setPendingTicketIds((prev) => [...prev, attendee.ticketId]);
    setNotice(null);
    try {
      const idempotencyKey =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `admin-checkin-${Date.now()}`;
      const result = await api<{
        data: { ticketId: string; checkedInAtUtc: string };
      }>(`/api/v1/check-ins`, {
        method: "POST",
        headers: { "Idempotency-Key": idempotencyKey },
        body: JSON.stringify({
          eventSessionId: attendee.eventSessionId,
          ticketCode: attendee.ticketCode,
          reason: "Admin support verification",
          bypassWindow,
        }),
      });
      setAttendees((current) =>
        current.map((item) =>
          item.ticketId === result.data.ticketId
            ? { ...item, status: "Used", checkedInAtUtc: result.data.checkedInAtUtc }
            : item,
        ),
      );
      setNotice({
        type: "success",
        text: `Đã check-in vé ${attendee.ticketCode} (${attendee.attendeeName}).`,
      });
      try {
        await loadAll();
      } catch {
        setNotice({
          type: "success",
          text: `Đã check-in vé ${attendee.ticketCode}, nhưng chưa tải lại được danh sách. Hãy bấm "Đồng bộ dữ liệu DB" để đối chiếu trạng thái.`,
        });
      }
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === "TICKET_ALREADY_USED") {
        setNotice({
          type: "error",
          text: `Vé ${attendee.ticketCode} đã được sử dụng trước đó (TICKET_ALREADY_USED).`,
        });
      } else if (cause instanceof ApiError && cause.code === "CHECK_IN_WINDOW_CLOSED") {
        setNotice({
          type: "error",
          text: "Ngoài khung giờ phiên sự kiện (CHECK_IN_WINDOW_CLOSED). Hãy bật 'Cho phép check-in ngoài khung giờ phiên' để hỗ trợ kiểm thử.",
        });
      } else {
        setNotice({
          type: "error",
          text: cause instanceof Error ? cause.message : "Check-in thất bại.",
        });
      }
    } finally {
      setPendingTicketIds((prev) => prev.filter((id) => id !== attendee.ticketId));
    }
  };

  const selectTab = useCallback((tab: AdminTab) => {
    setActiveTab(tab);
    setNotice(null);
  }, []);

  const refresh = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  const startEditOrganizer = useCallback((org: OrganizerProfile) => {
    setEditingOrganizerId(org.id);
    setOrgName(org.name);
    setOrgSlug(org.slug);
    setOrgEmail(org.contactEmail);
    setOrgDescription(org.description);
  }, []);

  const cancelEditOrganizer = useCallback(() => {
    setEditingOrganizerId(null);
    setOrgName("");
    setOrgSlug("");
    setOrgEmail("");
    setOrgDescription("");
  }, []);

  return {
    activeTab,
    setActiveTab,
    selectTab,
    organizers,
    events,
    orders,
    users,
    analytics,
    loading,
    error,
    notice,
    refresh,
    searchQuery,
    setSearchQuery,
    eventStatusFilter,
    setEventStatusFilter,
    orderStatusFilter,
    setOrderStatusFilter,
    editingOrganizerId,
    orgOwnerUserId,
    setOrgOwnerUserId,
    orgName,
    setOrgName,
    orgSlug,
    setOrgSlug,
    orgEmail,
    setOrgEmail,
    orgDescription,
    setOrgDescription,
    savingOrganizer,
    pendingTicketIds,
    bypassWindow,
    setBypassWindow,
    organizerUsersWithoutProfile,
    eventBreakdownMap,
    filteredEvents,
    filteredOrders,
    filteredAttendees,
    handleSaveOrganizer,
    handleDeleteOrganizer,
    handleEventLifecycle,
    handleAdminCheckIn,
    startEditOrganizer,
    cancelEditOrganizer,
  };
}
