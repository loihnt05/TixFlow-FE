"use client";

import { ErrorState } from "@/components/states/error-state";
import { ORGANIZER_NAV } from "./organizer-helpers";
import { OrganizerContentSkeleton } from "./organizer-shared";
import { OrganizerOverviewSection } from "./organizer-overview-section";
import { OrganizerEventsSection } from "./organizer-events-section";
import { OrganizerOrdersSection } from "./organizer-orders-section";
import { OrganizerAttendeesSection } from "./organizer-attendees-section";
import { OrganizerAnalyticsSection } from "./organizer-analytics-section";
import { OrganizerSettingsSection } from "./organizer-settings-section";
import { OrganizerShell } from "./organizer-shell";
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
    <OrganizerShell
      section={section}
      eventSlug={eventSlug}
      profileName={workspace.profile?.name}
      activeTitle={activeTitle}
      showMissingProfileBanner={!workspace.loading && !workspace.profile && section !== "settings"}
      onRefresh={workspace.refreshWorkspace}
    >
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
    </OrganizerShell>
  );
}
