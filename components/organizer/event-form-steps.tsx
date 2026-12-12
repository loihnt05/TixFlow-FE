"use client";

import { ImagePlus, Plus } from "lucide-react";
import type { EventCategory } from "@/lib/mock/events";

export type TicketFormat = "registration" | "tiered" | "seating";

export const EVENT_FORM_STEPS = ["Basics", "Images", "Date & location", "Tickets", "Review"] as const;
export const DEFAULT_EVENT_DATE = "2026-11-15";

export const TICKET_FORMAT_TEMPLATES = [
  {
    id: "registration" as const,
    title: "Free Registration",
    desc: "Free pass + Registration summary (Work Life Festival style)",
  },
  {
    id: "tiered" as const,
    title: "Tiered / Phase Tickets",
    desc: "Paid tiers, Promo codes & Order VAT summary (Economic Forum style)",
  },
  {
    id: "seating" as const,
    title: "Date, Round & Zone Seating",
    desc: "Show calendar, Arena zone map & Seat picker (Concert / Fanmeeting style)",
  },
];

export function localDateTime(date: string, time: string): string {
  const value = new Date(`${date}T${time}:00+07:00`);
  if (Number.isNaN(value.getTime())) throw new Error("Event date and time are invalid.");
  return value.toISOString();
}

export function dateParts(value: string): { date: string; time: string } {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const parts = Object.fromEntries(
    formatter.formatToParts(new Date(value)).map((part) => [part.type, part.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

export function messageOf(cause: unknown): string {
  return cause instanceof Error ? cause.message : "Unable to save the event. Please try again.";
}

export function ticketCode(value: string): string {
  return (
    value
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "GENERAL"
  );
}

interface EventBasicsFieldsProps {
  name: string;
  onNameChange: (value: string) => void;
  category: EventCategory;
  onCategoryChange: (value: EventCategory) => void;
  description: string;
  onDescriptionChange: (value: string) => void;
}

export function EventBasicsFields({
  name,
  onNameChange,
  category,
  onCategoryChange,
  description,
  onDescriptionChange,
}: EventBasicsFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="text-xs font-bold text-slate-600 sm:col-span-2">
        Event name
        <input
          required
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
          placeholder="Give your event a name"
        />
      </label>
      <label className="text-xs font-bold text-slate-600">
        Category
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value as EventCategory)}
          className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal"
        >
          <option value="technology">IT & Tech</option>
          <option value="business">Business</option>
          <option value="music">Music</option>
          <option value="education">Education</option>
          <option value="art">Art & Design</option>
          <option value="workshop">Workshop</option>
        </select>
      </label>
      <div className="text-xs text-slate-500 sm:pt-7">
        Choose the category that best describes your event.
      </div>
      <label className="text-xs font-bold text-slate-600 sm:col-span-2">
        Description
        <textarea
          required
          rows={5}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"
          placeholder="Tell people what makes this event worth attending"
        />
      </label>
    </div>
  );
}

export function EventImageFields({
  imageUrl,
  onImageUrlChange,
}: {
  imageUrl: string;
  onImageUrlChange: (value: string) => void;
}) {
  return (
    <div>
      <div
        className="flex min-h-52 flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-center"
        style={
          imageUrl
            ? {
                backgroundImage: `linear-gradient(rgb(15 23 42 / 35%), rgb(15 23 42 / 35%)), url(${imageUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      >
        <ImagePlus size={28} className={imageUrl ? "text-white" : "text-[#e7653c]"} />
        <span className={`mt-3 text-sm font-bold ${imageUrl ? "text-white" : ""}`}>
          {imageUrl ? "Cover image preview" : "Add a cover image URL"}
        </span>
        <span className={`mt-1 text-xs ${imageUrl ? "text-white/90" : "text-slate-500"}`}>
          Recommended 1600 × 900 px
        </span>
      </div>
      <label className="mt-4 block text-xs font-bold text-slate-600">
        Image URL
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => onImageUrlChange(e.target.value)}
          className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
          placeholder="https://images.example.com/event-cover.jpg"
        />
      </label>
      <p className="mt-3 text-xs text-slate-500">
        TixFlow stores only the HTTP(S) image URL, not binary image data.
      </p>
    </div>
  );
}

interface EventSessionVenueFieldsProps {
  startDate: string;
  onStartDateChange: (value: string) => void;
  startTime: string;
  onStartTimeChange: (value: string) => void;
  endDate: string;
  onEndDateChange: (value: string) => void;
  endTime: string;
  onEndTimeChange: (value: string) => void;
  venue: string;
  onVenueChange: (value: string) => void;
  address: string;
  onAddressChange: (value: string) => void;
  city: string;
  onCityChange: (value: string) => void;
}

export function EventSessionVenueFields({
  startDate,
  onStartDateChange,
  startTime,
  onStartTimeChange,
  endDate,
  onEndDateChange,
  endTime,
  onEndTimeChange,
  venue,
  onVenueChange,
  address,
  onAddressChange,
  city,
  onCityChange,
}: EventSessionVenueFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="text-xs font-bold text-slate-600">
        Start date
        <input
          type="date"
          required
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
        />
      </label>
      <label className="text-xs font-bold text-slate-600">
        Start time
        <input
          type="time"
          required
          value={startTime}
          onChange={(e) => onStartTimeChange(e.target.value)}
          className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
        />
      </label>
      <label className="text-xs font-bold text-slate-600">
        End date
        <input
          type="date"
          required
          value={endDate}
          onChange={(e) => onEndDateChange(e.target.value)}
          className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
        />
      </label>
      <label className="text-xs font-bold text-slate-600">
        End time
        <input
          type="time"
          required
          value={endTime}
          onChange={(e) => onEndTimeChange(e.target.value)}
          className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
        />
      </label>
      <label className="text-xs font-bold text-slate-600">
        Venue
        <input
          required
          value={venue}
          onChange={(e) => onVenueChange(e.target.value)}
          className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
          placeholder="Venue name"
        />
      </label>
      <label className="text-xs font-bold text-slate-600">
        Address
        <input
          required
          value={address}
          onChange={(e) => onAddressChange(e.target.value)}
          className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
          placeholder="Street address"
        />
      </label>
      <label className="text-xs font-bold text-slate-600">
        City
        <input
          required
          value={city}
          onChange={(e) => onCityChange(e.target.value)}
          className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal"
        />
      </label>
    </div>
  );
}

interface EventTicketsFieldsProps {
  ticketFormat: TicketFormat;
  onSelectTicketFormat: (format: TicketFormat) => void;
  ticketName: string;
  onTicketNameChange: (value: string) => void;
  price: number;
  onPriceChange: (value: number) => void;
  quantity: number;
  onQuantityChange: (value: number) => void;
  maxPerOrder: number;
  onMaxPerOrderChange: (value: number) => void;
}

export function EventTicketsFields({
  ticketFormat,
  onSelectTicketFormat,
  ticketName,
  onTicketNameChange,
  price,
  onPriceChange,
  quantity,
  onQuantityChange,
  maxPerOrder,
  onMaxPerOrderChange,
}: EventTicketsFieldsProps) {
  return (
    <div className="space-y-5">
      {/* Zipevent Ticketing Format Selector */}
      <div>
        <div className="text-xs font-bold text-slate-600">
          Ticketing UI Template (Zipevent Standard)
        </div>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {TICKET_FORMAT_TEMPLATES.map((tmpl) => (
            <button
              key={tmpl.id}
              type="button"
              onClick={() => onSelectTicketFormat(tmpl.id)}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                ticketFormat === tmpl.id
                  ? "border-[#ef5360] bg-[#FFEFF0]/50 ring-1 ring-[#ef5360]/25"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="text-xs font-extrabold text-slate-900">{tmpl.title}</div>
              <div className="mt-1 text-[11px] leading-snug text-slate-500">{tmpl.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-2 flex items-center justify-between">
        <div>
          <div className="text-sm font-bold">{ticketName}</div>
          <div className="mt-0.5 text-xs text-slate-500">
            {ticketFormat === "seating" ? "Reserved Seating Zone" : "General Admission Tier"}
          </div>
        </div>
        <button type="button" aria-label="Add ticket type" className="button-outline !min-h-9 !px-3">
          <Plus size={15} />
          Add ticket
        </button>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-100 p-4 sm:grid-cols-2">
        <label className="text-xs font-bold text-slate-600">
          Ticket / Zone name
          <input
            required
            value={ticketName}
            onChange={(e) => onTicketNameChange(e.target.value)}
            className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal"
          />
        </label>
        <label className="text-xs font-bold text-slate-600">
          Price (VND)
          <input
            type="number"
            min="0"
            disabled={ticketFormat === "registration"}
            value={ticketFormat === "registration" ? 0 : price}
            onChange={(e) => onPriceChange(Number(e.target.value))}
            className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal disabled:bg-slate-50"
          />
        </label>
        <label className="text-xs font-bold text-slate-600">
          Capacity
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => onQuantityChange(Number(e.target.value))}
            className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal"
          />
        </label>
        <label className="text-xs font-bold text-slate-600">
          Max tickets per order
          <input
            type="number"
            min="1"
            max="50"
            value={maxPerOrder}
            onChange={(e) => onMaxPerOrderChange(Number(e.target.value))}
            className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal"
          />
        </label>
      </div>
      <p className="text-xs text-slate-500">
        Selected format automatically configures the public Zipevent booking layout, order summary card, and inventory mode.
      </p>
    </div>
  );
}

export function EventReviewStep({
  imageUrl,
  name,
  description,
  venue,
  price,
  quantity,
}: {
  imageUrl: string;
  name: string;
  description: string;
  venue: string;
  price: number;
  quantity: number;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100">
      <div
        className="h-40 bg-[#fff0e9] bg-cover bg-center p-5"
        style={
          imageUrl
            ? {
                backgroundImage: `linear-gradient(rgb(255 240 233 / 88%), rgb(255 240 233 / 88%)), url(${imageUrl})`,
              }
            : undefined
        }
      >
        <p className="eyebrow">Event preview</p>
        <h3 className="mt-3 max-w-xl text-2xl font-extrabold">{name || "Your event name"}</h3>
        <p className="mt-2 text-sm text-slate-600">
          {description || "Your event description will appear here."}
        </p>
      </div>
      <div className="grid gap-3 p-5 text-sm sm:grid-cols-2">
        <div>
          <span className="text-slate-400">Venue</span>
          <div className="mt-1 font-bold">{venue || "Venue not set"}</div>
        </div>
        <div>
          <span className="text-slate-400">Tickets</span>
          <div className="mt-1 font-bold">
            {Number(price).toLocaleString()} VND · {quantity} planned
          </div>
        </div>
      </div>
    </div>
  );
}
