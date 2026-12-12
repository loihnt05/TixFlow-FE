"use client";

import Link from "next/link";
import { Plus, Search } from "lucide-react";
import type { EventSalesSummaryDto, ManagedEvent } from "@/lib/catalog";
import type { OrganizerEventAction } from "./organizer-helpers";
import { EventRows } from "./organizer-shared";

interface OrganizerEventsSectionProps {
  query: string;
  onQueryChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  events: ManagedEvent[];
  eventBreakdownMap: Map<string, EventSalesSummaryDto>;
  onAction: (action: OrganizerEventAction, event: ManagedEvent) => void;
}

export function OrganizerEventsSection({
  query,
  onQueryChange,
  status,
  onStatusChange,
  events,
  eventBreakdownMap,
  onAction,
}: OrganizerEventsSectionProps) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <div className="mb-5 flex flex-wrap gap-3">
        <label className="header-search flex-1 !bg-white">
          <Search size={16} className="text-slate-400" />
          <input
            aria-label="Search events"
            placeholder="Tìm sự kiện theo tên..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />
        </label>
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="h-11 rounded-full border border-slate-200 bg-white px-4 text-xs"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
        <Link href="/organizer/events/create" className="button-primary !px-4">
          <Plus size={14} />
          Create event
        </Link>
      </div>
      <EventRows
        events={events}
        breakdownMap={eventBreakdownMap}
        actions
        onAction={onAction}
      />
    </section>
  );
}
