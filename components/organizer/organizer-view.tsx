"use client";

import Link from "next/link";
import { AlertCircle, BarChart3, Plus, RefreshCw } from "lucide-react";
import { ErrorState } from "@/components/states/error-state";
import { VIETNAM_TIME_ZONE } from "@/lib/catalog";
import { ORGANIZER_NAV } from "./organizer-helpers";
import { OrganizerContentSkeleton } from "./organizer-shared";
import { OrganizerOverviewSection } from "./organizer-overview-section";
import { OrganizerEventsSection } from "./organizer-events-section";
import { OrganizerOrdersSection } from "./organizer-orders-section";
import { OrganizerAttendeesSection } from "./organizer-attendees-section";
import { OrganizerAnalyticsSection } from "./organizer-analytics-section";
import { OrganizerSettingsSection } from "./organizer-settings-section";
import { useOrganizerWorkspace } from "./use-organizer-workspace";

export function OrganizerView({
  section = "overview",
  eventSlug,
}: {
  section?: string;
  eventSlug?: string;
}) {
  const workspace = useOrganizerWorkspace(eventSlug);

  const activeTitle = eventSlug
    ? workspace.activeEvent
      ? `Attendees · ${workspace.activeEvent.title}`
      : `Event attendees (${eventSlug})`
    : ORGANIZER_NAV.find((item) => item.key === section)?.title ?? "Overview";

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
                {workspace.profile?.name ?? "Workspace"}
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
                onClick={workspace.refreshWorkspace}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw size={13} />
                Làm mới
              </button>
            </div>
          </div>

          {!workspace.loading && !workspace.profile && section !== "settings" && (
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

          {workspace.error && (
            <div className="mb-5">
              <ErrorState
                compact
                title="Không thể tải dữ liệu quản trị"
                message={workspace.error}
                homeHref="/organizer"
                homeLabel="Về trang tổng quan"
                onRetry={workspace.retryWorkspace}
              />
            </div>
          )}

          {workspace.loading && !workspace.error && <OrganizerContentSkeleton />}

          {workspace.ready && section === "overview" && (
            <OrganizerOverviewSection
              stats={workspace.stats}
              analytics={workspace.analytics}
              orders={workspace.orders}
              events={workspace.events}
              eventBreakdownMap={workspace.eventBreakdownMap}
              rangeDays={workspace.rangeDays}
              onRangeDaysChange={workspace.setRangeDays}
            />
          )}

          {workspace.ready && section === "events" && (
            <OrganizerEventsSection
              query={workspace.query}
              onQueryChange={workspace.setQuery}
              status={workspace.status}
              onStatusChange={workspace.setStatus}
              events={workspace.filteredEvents}
              eventBreakdownMap={workspace.eventBreakdownMap}
              onAction={workspace.handleEventAction}
            />
          )}

          {workspace.ready && section === "orders" && (
            <OrganizerOrdersSection
              query={workspace.query}
              onQueryChange={workspace.setQuery}
              selectedEventFilter={workspace.selectedEventFilter}
              onSelectedEventFilterChange={workspace.setSelectedEventFilter}
              orderStatusFilter={workspace.orderStatusFilter}
              onOrderStatusFilterChange={workspace.setOrderStatusFilter}
              events={workspace.events}
              totalOrdersCount={workspace.orders.length}
              filteredOrders={workspace.filteredOrders}
            />
          )}

          {workspace.ready && section === "attendees" && (
            <OrganizerAttendeesSection
              eventSlug={eventSlug}
              activeEvent={workspace.activeEvent}
              events={workspace.events}
              allSessions={workspace.allSessions}
              filteredAttendees={workspace.filteredAttendees}
              selectedEventFilter={workspace.selectedEventFilter}
              onSelectedEventFilterChange={workspace.setSelectedEventFilter}
              attendeeSearch={workspace.attendeeSearch}
              onAttendeeSearchChange={workspace.setAttendeeSearch}
              pendingTicketIds={workspace.pendingTicketIds}
              checkInFeedback={workspace.checkInFeedback}
              onCheckInFeedbackChange={workspace.setCheckInFeedback}
              manualSessionId={workspace.manualSessionId}
              onManualSessionIdChange={workspace.setManualSessionId}
              manualCodeOrQr={workspace.manualCodeOrQr}
              onManualCodeOrQrChange={workspace.setManualCodeOrQr}
              manualReason={workspace.manualReason}
              onManualReasonChange={workspace.setManualReason}
              bypassWindow={workspace.bypassWindow}
              onBypassWindowChange={workspace.setBypassWindow}
              manualSubmitting={workspace.manualSubmitting}
              onManualSubmittingChange={workspace.setManualSubmitting}
              onPerformCheckIn={workspace.performCheckIn}
            />
          )}

          {workspace.ready && section === "analytics" && (
            <OrganizerAnalyticsSection
              analytics={workspace.analytics}
              events={workspace.events}
              eventBreakdownMap={workspace.eventBreakdownMap}
              rangeDays={workspace.rangeDays}
              onRangeDaysChange={workspace.setRangeDays}
              selectedEventFilter={workspace.selectedEventFilter}
              onSelectedEventFilterChange={workspace.setSelectedEventFilter}
              paidTicketsSold={workspace.paidTicketsSold}
              paidRevenue={workspace.paidRevenue}
              paidOrdersCount={workspace.paidOrdersCount}
              checkedInCount={workspace.checkedInCount}
              issuedTicketsCount={workspace.issuedTicketsCount}
            />
          )}

          {workspace.ready && section === "settings" && (
            <OrganizerSettingsSection
              profileName={workspace.profileName}
              onProfileNameChange={workspace.setProfileName}
              profileEmail={workspace.profileEmail}
              onProfileEmailChange={workspace.setProfileEmail}
              profileDescription={workspace.profileDescription}
              onProfileDescriptionChange={workspace.setProfileDescription}
              profileSavedMessage={workspace.profileSavedMessage}
              onSaveProfile={workspace.handleSaveProfile}
            />
          )}
        </section>
      </div>
    </main>
  );
}
