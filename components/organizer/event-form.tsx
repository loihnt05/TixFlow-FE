"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useApi } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import type { ManagedEventDto, ManagedSession, ManagedTicketType, ManagedVenue } from "@/lib/catalog";
import type { EventCategory } from "@/lib/mock/events";
import {
  DEFAULT_EVENT_DATE,
  EVENT_FORM_STEPS,
  EventBasicsFields,
  EventImageFields,
  EventReviewStep,
  EventSessionVenueFields,
  EventTicketsFields,
  dateParts,
  localDateTime,
  messageOf,
  ticketCode,
  type TicketFormat,
} from "./event-form-steps";

export function EventForm({ eventId }: { eventId?: string }) {
  const api = useApi();
  const [existing, setExisting] = useState<ManagedEventDto>();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<EventCategory>("technology");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [venue, setVenue] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Ho Chi Minh City");
  const [startDate, setStartDate] = useState(DEFAULT_EVENT_DATE);
  const [startTime, setStartTime] = useState("10:00");
  const [endDate, setEndDate] = useState(DEFAULT_EVENT_DATE);
  const [endTime, setEndTime] = useState("18:00");
  const [price, setPrice] = useState(250000);
  const [quantity, setQuantity] = useState(250);
  const [maxPerOrder, setMaxPerOrder] = useState(10);
  const [ticketFormat, setTicketFormat] = useState<TicketFormat>("tiered");
  const [ticketName, setTicketName] = useState("General Admission");
  const [existingTicket, setExistingTicket] = useState<ManagedTicketType>();
  const [loading, setLoading] = useState(Boolean(eventId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);
  const [published, setPublished] = useState(false);

  useEffect(() => {
    if (!eventId) return;
    const controller = new AbortController();
    void api<ManagedEventDto>(`/api/v1/management/events/${eventId}`, controller.signal)
      .then(async (item) => {
        const session = item.sessions[0];
        setExisting(item);
        setName(item.name);
        setCategory(item.category.toLowerCase() as EventCategory);
        setDescription(item.description);
        setImageUrl(item.imageUrl ?? "");
        setVenue(item.venue?.name ?? "");
        setAddress(item.venue?.addressLine ?? "");
        setCity(item.venue?.city ?? "Ho Chi Minh City");
        if (session) {
          const start = dateParts(session.startsAtUtc);
          const end = dateParts(session.endsAtUtc);
          setStartDate(start.date);
          setStartTime(start.time);
          setEndDate(end.date);
          setEndTime(end.time);
          const tickets = await api<ManagedTicketType[]>(
            `/api/v1/management/event-sessions/${session.id}/ticket-types`,
            controller.signal,
          );
          const ticket = tickets[0];
          if (ticket) {
            setExistingTicket(ticket);
            setTicketName(ticket.name);
            setPrice(ticket.price);
            setQuantity(ticket.capacity);
            setMaxPerOrder(ticket.maxPerOrder || 10);
            setTicketFormat(
              ticket.inventoryMode === "ReservedSeating"
                ? "seating"
                : ticket.price === 0
                  ? "registration"
                  : "tiered",
            );
          }
        }
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(messageOf(cause));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [api, eventId]);

  function handleSelectTicketFormat(format: TicketFormat) {
    setTicketFormat(format);
    if (format === "registration") {
      setPrice(0);
      setTicketName("Free Registration");
      setMaxPerOrder(4);
    } else if (format === "seating") {
      if (price === 0) setPrice(650000);
      setTicketName("VIP Zone A");
      setMaxPerOrder(4);
    } else {
      if (price === 0) setPrice(250000);
      setTicketName("Early Bird");
      setMaxPerOrder(10);
    }
  }

  async function save(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const submitter = (formEvent.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const shouldPublish = submitter?.value === "published";
    setSaving(true);
    setError(undefined);
    try {
      const venuePayload = JSON.stringify({
        name: venue,
        addressLine: address,
        city,
        countryCode: "VN",
        timeZone: "Asia/Ho_Chi_Minh",
      });
      const savedVenue = existing?.venue
        ? await api<ManagedVenue>(`/api/v1/management/venues/${existing.venue.id}`, {
            method: "PUT",
            body: venuePayload,
          })
        : await api<ManagedVenue>("/api/v1/management/venues", {
            method: "POST",
            body: venuePayload,
          });

      const startsAtUtc = localDateTime(startDate, startTime);
      const endsAtUtc = localDateTime(endDate, endTime);
      const eventPayload = JSON.stringify({
        name,
        slug: existing?.slug,
        description,
        category,
        venueId: savedVenue.id,
        imageUrl: imageUrl || undefined,
        saleStartsAtUtc: new Date().toISOString(),
        saleEndsAtUtc: startsAtUtc,
        version: existing?.version ?? 0,
      });
      let savedEvent = existing
        ? await api<ManagedEventDto>(`/api/v1/management/events/${existing.id}`, {
            method: "PATCH",
            body: eventPayload,
          })
        : await api<ManagedEventDto>("/api/v1/management/events", {
            method: "POST",
            body: eventPayload,
          });

      const currentSession = existing?.sessions[0];
      const sessionPayload = JSON.stringify({
        name: currentSession?.name ?? "Main session",
        startsAtUtc,
        endsAtUtc,
        version: currentSession?.version ?? 0,
      });
      let savedSession: ManagedSession;
      if (currentSession) {
        savedSession = await api<ManagedSession>(
          `/api/v1/management/event-sessions/${currentSession.id}`,
          { method: "PUT", body: sessionPayload },
        );
      } else {
        savedSession = await api<ManagedSession>(
          `/api/v1/management/events/${savedEvent.id}/sessions`,
          { method: "POST", body: sessionPayload },
        );
      }

      const ticketPayload = JSON.stringify({
        name: ticketName,
        code: ticketCode(ticketName),
        description:
          ticketFormat === "registration"
            ? "Free registration pass with instant QR check-in"
            : ticketFormat === "seating"
              ? "Reserved zone & seat ticket"
              : "Standard event access",
        price: ticketFormat === "registration" ? 0 : price,
        inventoryMode: ticketFormat === "seating" ? "ReservedSeating" : "GeneralAdmission",
        capacity: quantity,
        maxPerOrder,
        saleStartsAtUtc: new Date().toISOString(),
        saleEndsAtUtc: startsAtUtc,
      });
      if (existingTicket) {
        const updatedTicket = await api<ManagedTicketType>(
          `/api/v1/management/ticket-types/${existingTicket.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({ ...JSON.parse(ticketPayload), version: existingTicket.version }),
          },
        );
        if (updatedTicket.capacity !== quantity) {
          await api<ManagedTicketType>(
            `/api/v1/management/ticket-types/${existingTicket.id}/capacity`,
            {
              method: "PUT",
              body: JSON.stringify({ capacity: quantity, version: updatedTicket.version }),
            },
          );
        }
      } else {
        const ticket = await api<ManagedTicketType>(
          `/api/v1/management/event-sessions/${savedSession.id}/ticket-types`,
          { method: "POST", body: ticketPayload },
        );
        setExistingTicket(ticket);
      }

      if (shouldPublish && savedEvent.status.toLowerCase() === "draft") {
        savedEvent = await api<ManagedEventDto>(
          `/api/v1/management/events/${savedEvent.id}/publish`,
          {
            method: "POST",
            body: JSON.stringify({ version: savedEvent.version }),
          },
        );
      }
      setExisting(savedEvent);
      setPublished(savedEvent.status.toLowerCase() === "published");
      setDone(true);
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        className="space-y-5 rounded-2xl border border-slate-100 bg-white p-5 sm:p-7"
      >
        <span className="sr-only">Loading event…</span>
        <Skeleton className="h-7 w-48" />
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 sm:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Event setup</p>
          <h2 className="mt-1 text-xl font-extrabold">
            {eventId ? "Edit event" : "Create an event"}
          </h2>
        </div>
        <Link
          href="/organizer/events"
          className="text-xs font-semibold text-slate-500 hover:text-[#e7653c]"
        >
          Save and exit
        </Link>
      </div>

      {error && (
        <p role="alert" className="notice mb-5">
          {error}
        </p>
      )}

      {done ? (
        <div className="rounded-2xl bg-emerald-50 p-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-emerald-700">
            <Check />
          </span>
          <h3 className="mt-4 text-lg font-extrabold">
            Event saved {published ? "and published" : "as a draft"}
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            Organizer, venue, event and session data are now stored by TixFlow.
          </p>
          <Link href="/organizer/events" className="button-primary mt-5">
            Back to events
          </Link>
        </div>
      ) : (
        <form onSubmit={save}>
          <ol className="mb-7 grid grid-cols-5 gap-1">
            {EVENT_FORM_STEPS.map((label, index) => (
              <li key={label} className="text-center">
                <div
                  className={`mx-auto grid h-8 w-8 place-items-center rounded-full text-xs font-extrabold ${
                    index <= step ? "bg-[#f36b3f] text-white" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {index < step ? <Check size={14} /> : index + 1}
                </div>
                <span
                  className={`mt-2 hidden text-[10px] font-bold sm:block ${
                    index === step ? "text-slate-800" : "text-slate-400"
                  }`}
                >
                  {label}
                </span>
              </li>
            ))}
          </ol>

          {step === 0 && (
            <EventBasicsFields
              name={name}
              onNameChange={setName}
              category={category}
              onCategoryChange={setCategory}
              description={description}
              onDescriptionChange={setDescription}
            />
          )}
          {step === 1 && (
            <EventImageFields imageUrl={imageUrl} onImageUrlChange={setImageUrl} />
          )}
          {step === 2 && (
            <EventSessionVenueFields
              startDate={startDate}
              onStartDateChange={setStartDate}
              startTime={startTime}
              onStartTimeChange={setStartTime}
              endDate={endDate}
              onEndDateChange={setEndDate}
              endTime={endTime}
              onEndTimeChange={setEndTime}
              venue={venue}
              onVenueChange={setVenue}
              address={address}
              onAddressChange={setAddress}
              city={city}
              onCityChange={setCity}
            />
          )}
          {step === 3 && (
            <EventTicketsFields
              ticketFormat={ticketFormat}
              onSelectTicketFormat={handleSelectTicketFormat}
              ticketName={ticketName}
              onTicketNameChange={setTicketName}
              price={price}
              onPriceChange={setPrice}
              quantity={quantity}
              onQuantityChange={setQuantity}
              maxPerOrder={maxPerOrder}
              onMaxPerOrderChange={setMaxPerOrder}
            />
          )}
          {step === 4 && (
            <EventReviewStep
              imageUrl={imageUrl}
              name={name}
              description={description}
              venue={venue}
              price={price}
              quantity={quantity}
            />
          )}

          <div className="mt-8 flex justify-between border-t border-slate-100 pt-5">
            <button
              type="button"
              disabled={step === 0 || saving}
              onClick={() => setStep((value) => value - 1)}
              className="button-outline disabled:opacity-40"
            >
              <ArrowLeft size={15} />
              Back
            </button>
            {step < EVENT_FORM_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((value) => value + 1)}
                className="button-primary"
              >
                Continue
                <ArrowRight size={15} />
              </button>
            ) : (
              <div className="flex gap-2">
                <button type="submit" value="draft" disabled={saving} className="button-outline">
                  {saving ? "Saving…" : "Save draft"}
                </button>
                <button type="submit" value="published" disabled={saving} className="button-primary">
                  Publish event
                  <Check size={15} />
                </button>
              </div>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
