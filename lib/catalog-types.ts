import type { Event } from "@/lib/mock/events";

export interface PublicOrganizerDto {
  id: string;
  name: string;
  slug: string;
  description: string;
  eventCount: number;
  avatarUrl?: string | null;
  websiteUrl?: string | null;
  isVerified?: boolean;
  followerCount?: number;
}

export interface PublicVenueDto {
  id: string;
  name: string;
  addressLine: string;
  ward?: string | null;
  district?: string | null;
  city: string;
  countryCode: string;
  timeZone: string;
}

export interface PublicTicketTypeDto {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  inventoryMode: "GeneralAdmission" | "ReservedSeating";
  totalQuantity: number;
  heldQuantity: number;
  soldQuantity: number;
  availableQuantity: number;
  version: number;
  updatedAtUtc: string;
  maxPerOrder: number;
  saleStartsAtUtc?: string;
  saleEndsAtUtc?: string;
  seats: Array<{
    id: string;
    section: string;
    rowLabel: string;
    seatNumber: string;
    isAccessible: boolean;
    status: "Available" | "Held" | "Sold" | "Unavailable";
  }>;
}

export interface PublicSessionDto {
  id: string;
  name: string;
  startsAtUtc: string;
  endsAtUtc: string;
  status: string;
  ticketTypes: PublicTicketTypeDto[];
}

export interface PublicEventDto {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  imageUrl?: string;
  status: string;
  saleStartsAtUtc?: string;
  saleEndsAtUtc?: string;
  publishedAtUtc?: string;
  createdAtUtc: string;
  updatedAtUtc: string;
  organizer: PublicOrganizerDto;
  venue?: PublicVenueDto;
  sessions: PublicSessionDto[];
}

export interface PublicEventPageDto {
  events: PublicEventDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface OrganizerProfile {
  id: string;
  ownerUserId: string;
  name: string;
  slug: string;
  description: string;
  contactEmail: string;
}

export interface ManagedVenue {
  id: string;
  organizerId: string;
  name: string;
  addressLine: string;
  ward?: string;
  district?: string;
  city: string;
  countryCode: string;
  timeZone: string;
}

export interface ManagedSession {
  id: string;
  eventId: string;
  name: string;
  startsAtUtc: string;
  endsAtUtc: string;
  status: string;
  version: number;
  ticketTypes: ManagedTicketSummary[];
}

export interface ManagedTicketSummary {
  id: string;
  name: string;
  code: string;
  price: number;
  currency: string;
  inventoryMode: "GeneralAdmission" | "ReservedSeating";
  capacity: number;
  availableQuantity: number;
  maxPerOrder: number;
  version: number;
}

export interface ManagedTicketType {
  id: string;
  eventSessionId: string;
  name: string;
  code: string;
  description?: string;
  price: number;
  currency: string;
  inventoryMode: "GeneralAdmission" | "ReservedSeating";
  capacity: number;
  maxPerOrder: number;
  saleStartsAtUtc?: string;
  saleEndsAtUtc?: string;
  version: number;
  inventory: {
    totalQuantity: number;
    heldQuantity: number;
    soldQuantity: number;
    availableQuantity: number;
    version: number;
    updatedAtUtc: string;
  };
}

export interface ManagedEventDto {
  id: string;
  organizerId: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  imageUrl?: string;
  status: string;
  saleStartsAtUtc?: string;
  saleEndsAtUtc?: string;
  publishedAtUtc?: string;
  version: number;
  createdAtUtc: string;
  updatedAtUtc: string;
  organizer?: OrganizerProfile;
  venue?: ManagedVenue;
  sessions: ManagedSession[];
}

export interface ManagedEvent extends Event {
  version: number;
  venueId?: string;
  sessionIds: string[];
}

export interface ManagedOrderDto {
  id: string;
  orderNumber: string;
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  eventSessionId: string;
  sessionName: string;
  sessionStartsAtUtc: string;
  buyerUserId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string | null;
  quantity: number;
  ticketSummary: string;
  totalAmount: number;
  currency: string;
  status: "PendingPayment" | "Paid" | "Cancelled" | "Expired" | "Refunded" | string;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface ManagedAttendeeDto {
  ticketId: string;
  ticketCode: string;
  orderId: string;
  orderNumber: string;
  orderStatus: string;
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  eventSessionId: string;
  sessionName: string;
  sessionStartsAtUtc: string;
  sessionEndsAtUtc: string;
  attendeeUserId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone?: string | null;
  ticketTypeName: string;
  unitPrice: number;
  currency: string;
  seatLabel?: string | null;
  status: "Issued" | "Used" | "Cancelled" | "Refunded" | string;
  issuedAtUtc: string;
  checkedInAtUtc?: string | null;
}

export interface DailySalesPointDto {
  date: string;
  label: string;
  paidRevenue: number;
  ticketsSold: number;
  paidOrdersCount: number;
  cancelledOrdersCount: number;
}

export interface EventSalesSummaryDto {
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  status: string;
  ticketsSold: number;
  capacity: number;
  paidRevenue: number;
  paidOrdersCount: number;
  cancelledOrdersCount: number;
  issuedTicketsCount: number;
  checkedInCount: number;
}

export interface ManagedAnalyticsDto {
  timeZone: string;
  currency: string;
  days: number;
  windowStartLocalDate: string;
  windowEndLocalDate: string;
  policyNote: string;
  totalPaidRevenue: number;
  totalTicketsSold: number;
  totalPaidOrdersCount: number;
  totalIssuedTicketsCount: number;
  totalCheckedInCount: number;
  pendingOrdersCount: number;
  cancelledOrdersCount: number;
  expiredOrdersCount: number;
  refundedOrdersCount: number;
  excludedOrdersAmount: number;
  windowPaidRevenue: number;
  windowTicketsSold: number;
  windowPaidOrdersCount: number;
  dailySeries: DailySalesPointDto[];
  eventBreakdown: EventSalesSummaryDto[];
}

export interface ManagedUserDto {
  id: string;
  email: string;
  displayName: string;
  phoneNumber?: string | null;
  role: string;
  status: string;
  createdAtUtc: string;
}
