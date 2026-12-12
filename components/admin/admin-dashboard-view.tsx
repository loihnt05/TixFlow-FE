"use client";

import { ProtectedRoute } from "@/components/protected-route";
import { ErrorState } from "@/components/states/error-state";
import { TableSkeleton } from "@/components/states/skeletons";
import { AdminOverviewTab } from "./admin-overview-tab";
import { AdminOrganizersTab } from "./admin-organizers-tab";
import { AdminEventsTab } from "./admin-events-tab";
import { AdminOrdersTab } from "./admin-orders-tab";
import { AdminAttendeesTab } from "./admin-attendees-tab";
import { AdminUsersTab } from "./admin-users-tab";
import {
  AdminNoticeBanner,
  AdminSidebarNav,
  AdminTabHeader,
} from "./admin-dashboard-chrome";
import { useAdminDashboard } from "./use-admin-dashboard";

export function AdminDashboardView() {
  const dashboard = useAdminDashboard();

  return (
    <ProtectedRoute roles={["Admin"]}>
      <main className="page-shell bg-[#f8f9fb]">
        <div className="container grid gap-6 py-6 lg:grid-cols-[240px_1fr] lg:py-8">
          <AdminSidebarNav
            activeTab={dashboard.activeTab}
            onSelectTab={dashboard.selectTab}
          />

          <section className="min-w-0">
            <AdminTabHeader
              activeTab={dashboard.activeTab}
              onRefresh={dashboard.refresh}
            />

            <AdminNoticeBanner notice={dashboard.notice} />

            {dashboard.error && (
              <div className="mb-5">
                <ErrorState
                  compact
                  title="Không thể tải dữ liệu Admin"
                  message={dashboard.error}
                  homeHref="/"
                  homeLabel="Về trang chủ"
                  onRetry={dashboard.refresh}
                />
              </div>
            )}

            {dashboard.loading && !dashboard.error && (
              <div className="rounded-2xl border border-slate-100 bg-white p-5">
                <TableSkeleton rows={6} columns={5} />
              </div>
            )}

            {!dashboard.loading && !dashboard.error && dashboard.activeTab === "overview" && (
              <AdminOverviewTab
                organizers={dashboard.organizers}
                users={dashboard.users}
                events={dashboard.events}
                orders={dashboard.orders}
                analytics={dashboard.analytics}
                onNavigateTab={dashboard.setActiveTab}
              />
            )}

            {!dashboard.loading && !dashboard.error && dashboard.activeTab === "organizers" && (
              <AdminOrganizersTab
                organizers={dashboard.organizers}
                events={dashboard.events}
                users={dashboard.users}
                organizerUsersWithoutProfile={dashboard.organizerUsersWithoutProfile}
                editingOrganizerId={dashboard.editingOrganizerId}
                orgOwnerUserId={dashboard.orgOwnerUserId}
                onOrgOwnerUserIdChange={dashboard.setOrgOwnerUserId}
                orgName={dashboard.orgName}
                onOrgNameChange={dashboard.setOrgName}
                orgSlug={dashboard.orgSlug}
                onOrgSlugChange={dashboard.setOrgSlug}
                orgEmail={dashboard.orgEmail}
                onOrgEmailChange={dashboard.setOrgEmail}
                orgDescription={dashboard.orgDescription}
                onOrgDescriptionChange={dashboard.setOrgDescription}
                savingOrganizer={dashboard.savingOrganizer}
                onSaveOrganizer={dashboard.handleSaveOrganizer}
                onEditOrganizer={dashboard.startEditOrganizer}
                onCancelEdit={dashboard.cancelEditOrganizer}
                onDeleteOrganizer={dashboard.handleDeleteOrganizer}
              />
            )}

            {!dashboard.loading && !dashboard.error && dashboard.activeTab === "events" && (
              <AdminEventsTab
                searchQuery={dashboard.searchQuery}
                onSearchQueryChange={dashboard.setSearchQuery}
                eventStatusFilter={dashboard.eventStatusFilter}
                onEventStatusFilterChange={dashboard.setEventStatusFilter}
                totalEventsCount={dashboard.events.length}
                filteredEvents={dashboard.filteredEvents}
                eventBreakdownMap={dashboard.eventBreakdownMap}
                onEventLifecycle={dashboard.handleEventLifecycle}
              />
            )}

            {!dashboard.loading && !dashboard.error && dashboard.activeTab === "orders" && (
              <AdminOrdersTab
                searchQuery={dashboard.searchQuery}
                onSearchQueryChange={dashboard.setSearchQuery}
                orderStatusFilter={dashboard.orderStatusFilter}
                onOrderStatusFilterChange={dashboard.setOrderStatusFilter}
                totalOrdersCount={dashboard.orders.length}
                filteredOrders={dashboard.filteredOrders}
              />
            )}

            {!dashboard.loading && !dashboard.error && dashboard.activeTab === "attendees" && (
              <AdminAttendeesTab
                searchQuery={dashboard.searchQuery}
                onSearchQueryChange={dashboard.setSearchQuery}
                bypassWindow={dashboard.bypassWindow}
                onBypassWindowChange={dashboard.setBypassWindow}
                filteredAttendees={dashboard.filteredAttendees}
                pendingTicketIds={dashboard.pendingTicketIds}
                onCheckIn={dashboard.handleAdminCheckIn}
              />
            )}

            {!dashboard.loading && !dashboard.error && dashboard.activeTab === "users" && (
              <AdminUsersTab users={dashboard.users} />
            )}
          </section>
        </div>
      </main>
    </ProtectedRoute>
  );
}
