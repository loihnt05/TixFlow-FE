import {
  BarChart3,
  CalendarDays,
  LayoutDashboard,
  Settings,
  Ticket,
  Users,
  type LucideIcon,
} from "lucide-react";
import { formatVietnamDateTime, type ManagedAttendeeDto } from "@/lib/catalog";

export interface OrganizerNavItem {
  key: string;
  title: string;
  href: string;
  Icon: LucideIcon;
}

export const ORGANIZER_NAV: OrganizerNavItem[] = [
  { key: "overview", title: "Overview", href: "/organizer", Icon: LayoutDashboard },
  { key: "events", title: "Events", href: "/organizer/events", Icon: CalendarDays },
  { key: "orders", title: "Orders", href: "/organizer/orders", Icon: Ticket },
  { key: "attendees", title: "Attendees", href: "/organizer/attendees", Icon: Users },
  { key: "analytics", title: "Analytics", href: "/organizer/analytics", Icon: BarChart3 },
  { key: "settings", title: "Settings", href: "/organizer/settings", Icon: Settings },
];

export const RANGE_OPTIONS: { label: string; days: number }[] = [
  { label: "7 ngày", days: 7 },
  { label: "14 ngày", days: 14 },
  { label: "30 ngày", days: 30 },
  { label: "90 ngày", days: 90 },
  { label: "365 ngày", days: 365 },
];

export interface CheckInFeedback {
  type: "success" | "error" | "warning";
  code?: string;
  message: string;
}

export interface OrganizerSessionOption {
  id: string;
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  sessionName: string;
  startsAtUtc: string;
  endsAtUtc: string;
}

export type OrganizerEventAction = "publish" | "cancel" | "duplicate" | "delete";

export interface CheckInParams {
  ticketId?: string;
  eventSessionId: string;
  ticketCode?: string;
  qrToken?: string;
  reason: string;
  bypassWindow: boolean;
}

export interface OrganizerStatCard {
  title: string;
  value: string;
  delta: string;
  Icon: LucideIcon;
}

export function downloadAttendeesCsv(attendees: ManagedAttendeeDto[]) {
  const rows = [
    [
      "TicketCode",
      "AttendeeName",
      "AttendeeEmail",
      "AttendeePhone",
      "EventTitle",
      "SessionName",
      "TicketType",
      "SeatLabel",
      "OrderNumber",
      "OrderStatus",
      "TicketStatus",
      "CheckedInAtUtc",
    ],
    ...attendees.map((item) => [
      item.ticketCode,
      item.attendeeName,
      item.attendeeEmail,
      item.attendeePhone ?? "",
      item.eventTitle,
      item.sessionName,
      item.ticketTypeName,
      item.seatLabel ?? "",
      item.orderNumber,
      item.orderStatus,
      item.status,
      item.checkedInAtUtc ? formatVietnamDateTime(item.checkedInAtUtc) : "",
    ]),
  ];
  const blob = new Blob(
    [
      rows
        .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
        .join("\n"),
    ],
    { type: "text/csv;charset=utf-8" },
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "tixflow-attendees.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

export function messageOf(cause: unknown) {
  return cause instanceof Error ? cause.message : "Unable to complete the request.";
}
