import type { Event, EventCategory } from "@/lib/mock/events";
import { eventArtwork } from "@/lib/event-artwork";
import { zipeventWideImages } from "@/lib/zipevent-wide-images";
import type { ManagedEvent, ManagedEventDto, PublicEventDto } from "./catalog-types";
import {
  dateInVietnamIso,
  resolveTicketSaleStatus,
  timeInVietnam,
  VIETNAM_TIME_ZONE,
} from "./catalog-formatters";

const fallbackImage =
  "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80";

export function toPublicEvent(item: PublicEventDto): Event {
  const session = item.sessions[0];
  const start = session?.startsAtUtc ?? item.saleStartsAtUtc ?? item.createdAtUtc;
  const end = session?.endsAtUtc ?? start;
  const tickets = session?.ticketTypes ?? [];
  const mappedTickets: Event["ticketTypes"] =
    tickets.length > 0
      ? tickets.map((ticket) => {
          const saleStart = ticket.saleStartsAtUtc ?? item.saleStartsAtUtc ?? item.createdAtUtc;
          const saleEnd = ticket.saleEndsAtUtc ?? item.saleEndsAtUtc ?? start;
          return {
            id: ticket.id,
            eventId: item.id,
            name: ticket.name,
            description: ticket.description,
            price: ticket.price,
            currency: ticket.currency,
            quantity: ticket.totalQuantity,
            sold: ticket.totalQuantity - ticket.availableQuantity,
            minPerOrder: 1,
            maxPerOrder: ticket.maxPerOrder,
            saleStart,
            saleEnd,
            status: resolveTicketSaleStatus(ticket.availableQuantity, saleStart, saleEnd),
            benefits: [],
            inventoryMode: ticket.inventoryMode,
            availableQuantity: ticket.availableQuantity,
            seats: ticket.seats,
          };
        })
      : [
          {
            id: `${item.id}-pending-inventory`,
            eventId: item.id,
            name: "General Admission",
            description: "Ticket inventory will be available soon",
            price: 0,
            currency: "VND",
            quantity: 0,
            sold: 0,
            minPerOrder: 1,
            maxPerOrder: 0,
            saleStart: item.saleStartsAtUtc ?? item.createdAtUtc,
            saleEnd: item.saleEndsAtUtc ?? start,
            status: "not_started" as const,
            benefits: [],
          },
        ];

  const hasReservedSeating = mappedTickets.some((t) => t.inventoryMode === "ReservedSeating");
  const allFree = tickets.length > 0 && mappedTickets.every((t) => t.price === 0);
  const ticketingMode: Event["ticketingMode"] = hasReservedSeating
    ? "seating"
    : allFree
      ? "registration"
      : "tiered";

  const rounds: Event["rounds"] =
    item.sessions.length > 0
      ? item.sessions.map((s) => ({
          id: s.id,
          sessionId: s.id,
          date: dateInVietnamIso(s.startsAtUtc),
          startTime: timeInVietnam(s.startsAtUtc),
          endTime: timeInVietnam(s.endsAtUtc),
          title: s.name || item.name,
        }))
      : undefined;

  return {
    id: item.id,
    slug: item.slug,
    title: item.name,
    description: item.description,
    shortDescription: item.description,
    coverImage:
      zipeventWideImages[item.slug] ||
      item.imageUrl ||
      eventArtwork(item.name, item.category, "wide"),
    thumbnailImage: item.imageUrl || eventArtwork(item.name, item.category, "poster"),
    category: item.category.toLowerCase() as EventCategory,
    ticketingMode,
    ctaLabel: tickets.length === 0 ? "View Event" : undefined,
    currency: mappedTickets[0]?.currency ?? "VND",
    enablePromoCode: ticketingMode === "tiered",
    rounds: hasReservedSeating || item.sessions.length > 1 ? rounds : undefined,
    organizer: {
      id: item.organizer.id,
      name: item.organizer.name,
      slug: item.organizer.slug,
      avatar: item.organizer.avatarUrl ?? null,
      description: item.organizer.description,
      website: item.organizer.websiteUrl ?? null,
      socialLinks: item.organizer.websiteUrl ? { website: item.organizer.websiteUrl } : {},
      verified: Boolean(item.organizer.isVerified),
      eventCount: item.organizer.eventCount,
      followerCount: item.organizer.followerCount ?? 0,
    },
    venue: {
      name: item.venue?.name ?? "Online Event",
      address: [item.venue?.addressLine, item.venue?.ward, item.venue?.district]
        .filter(Boolean)
        .join(", "),
      city: item.venue?.city ?? "Online",
      country: item.venue?.countryCode ?? "VN",
      latitude: 0,
      longitude: 0,
      capacity: tickets.reduce((sum, ticket) => sum + ticket.totalQuantity, 0),
      isOnline: !item.venue,
    },
    startDate: start,
    endDate: end,
    startTime: timeInVietnam(start),
    endTime: timeInVietnam(end),
    timezone: item.venue?.timeZone ?? "Asia/Ho_Chi_Minh",
    status: item.status.toLowerCase() as Event["status"],
    ticketTypes: mappedTickets,
    tags: [item.category],
    featured: false,
    viewCount: 0,
    createdAt: item.createdAtUtc,
    updatedAt: item.updatedAtUtc,
  };
}

export function toManagedEvent(item: ManagedEventDto): ManagedEvent {
  const session = item.sessions[0];
  const start = session?.startsAtUtc ?? item.saleStartsAtUtc ?? item.createdAtUtc;
  const end = session?.endsAtUtc ?? start;
  const status = item.status.toLowerCase() as Event["status"];
  const venue = item.venue;
  const tickets = item.sessions.flatMap((s) => s.ticketTypes ?? []);
  return {
    id: item.id,
    slug: item.slug,
    title: item.name,
    description: item.description,
    shortDescription: item.description,
    coverImage: item.imageUrl ?? fallbackImage,
    thumbnailImage: item.imageUrl ?? fallbackImage,
    category: item.category.toLowerCase() as EventCategory,
    organizer: {
      id: item.organizer?.id ?? item.organizerId,
      name: item.organizer?.name ?? "Organizer",
      slug: item.organizer?.slug ?? "organizer",
      avatar: null,
      description: item.organizer?.description ?? "",
      website: null,
      socialLinks: {},
      verified: false,
      eventCount: 0,
      followerCount: 0,
    },
    venue: {
      name: venue?.name ?? "Venue not set",
      address: venue?.addressLine ?? "",
      city: venue?.city ?? "",
      country: venue?.countryCode ?? "VN",
      latitude: 0,
      longitude: 0,
      capacity: tickets.reduce((sum, ticket) => sum + ticket.capacity, 0),
      isOnline: false,
    },
    startDate: start,
    endDate: end,
    startTime: timeInVietnam(start),
    endTime: timeInVietnam(end),
    timezone: venue?.timeZone ?? VIETNAM_TIME_ZONE,
    status,
    currency: tickets[0]?.currency ?? "VND",
    ticketTypes:
      tickets.length > 0
        ? tickets.map((ticket) => ({
            id: ticket.id,
            eventId: item.id,
            name: ticket.name,
            description: "",
            price: ticket.price,
            currency: ticket.currency,
            quantity: ticket.capacity,
            sold: ticket.capacity - ticket.availableQuantity,
            maxPerOrder: ticket.maxPerOrder,
            saleStart: item.saleStartsAtUtc ?? start,
            saleEnd: item.saleEndsAtUtc ?? start,
            status: resolveTicketSaleStatus(
              ticket.availableQuantity,
              item.saleStartsAtUtc,
              item.saleEndsAtUtc,
            ),
            benefits: [],
            inventoryMode: ticket.inventoryMode,
            availableQuantity: ticket.availableQuantity,
          }))
        : [
            {
              id: `${item.id}-pending-inventory`,
              eventId: item.id,
              name: "General Admission",
              description: "Ticket inventory is not configured yet",
              price: 0,
              currency: "VND",
              quantity: 0,
              sold: 0,
              maxPerOrder: 0,
              saleStart: item.saleStartsAtUtc ?? start,
              saleEnd: item.saleEndsAtUtc ?? start,
              status: "not_started",
              benefits: [],
            },
          ],
    tags: [item.category],
    featured: false,
    viewCount: 0,
    createdAt: item.createdAtUtc,
    updatedAt: item.updatedAtUtc,
    version: item.version,
    venueId: venue?.id,
    sessionIds: item.sessions.map((candidate) => candidate.id),
  };
}
