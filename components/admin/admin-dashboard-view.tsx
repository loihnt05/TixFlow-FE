"use client";

import {
  AlertCircle,
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import { ProtectedRoute } from "@/components/protected-route";
import { ErrorState } from "@/components/states/error-state";
import { TableSkeleton } from "@/components/states/skeletons";
import { VIETNAM_TIME_ZONE } from "@/lib/catalog";
import { AdminOverviewTab } from "./admin-overview-tab";
import { AdminOrganizersTab } from "./admin-organizers-tab";
import { AdminEventsTab } from "./admin-events-tab";
import { AdminOrdersTab } from "./admin-orders-tab";
import { AdminAttendeesTab } from "./admin-attendees-tab";
import { AdminUsersTab } from "./admin-users-tab";
import { useAdminDashboard, type AdminTab } from "./use-admin-dashboard";

const TABS: { key: AdminTab; label: string; Icon: typeof BarChart3 }[] = [
  { key: "overview", label: "Tổng quan toàn sàn", Icon: BarChart3 },
  { key: "organizers", label: "Nhà tổ chức (Organizers)", Icon: Building2 },
  { key: "events", label: "Kiểm duyệt Sự kiện", Icon: CalendarDays },
  { key: "orders", label: "Đơn hàng toàn sàn", Icon: Ticket },
  { key: "attendees", label: "Vé & Check-in", Icon: ShieldCheck },
  { key: "users", label: "Tài khoản (Users)", Icon: Users },
];

export function AdminDashboardView() {
  const dashboard = useAdminDashboard();

  return (
    <ProtectedRoute roles={["Admin"]}>
      <main className="page-shell bg-[#f8f9fb]">
        <div className="container grid gap-6 py-6 lg:grid-cols-[240px_1fr] lg:py-8">
          <aside className="h-fit rounded-2xl border border-slate-100 bg-white p-3">
            <div className="mb-4 flex items-center gap-3 rounded-xl p-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-white">
                <ShieldCheck size={19} />
              </span>
              <span>
                <span className="block text-sm font-extrabold">TixFlow Admin</span>
                <span className="mt-0.5 block text-[10px] text-slate-500">
                  System Administration
                </span>
              </span>
            </div>
            <nav className="space-y-1" aria-label="Admin navigation">
              {TABS.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => dashboard.selectTab(key)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                    dashboard.activeTab === key
                      ? "bg-orange-50 text-[#df623b]"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </nav>
          </aside>

          <section className="min-w-0">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Quản trị hệ thống · {VIETNAM_TIME_ZONE} (GMT+7)</p>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
                  {TABS.find((t) => t.key === dashboard.activeTab)?.label}
                </h1>
              </div>
              <button
                type="button"
                onClick={dashboard.refresh}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw size={13} />
                Đồng bộ dữ liệu DB
              </button>
            </div>

            {dashboard.notice && (
              <div
                role="status"
                className={`mb-5 flex items-center gap-2.5 rounded-2xl border p-4 text-xs font-semibold ${
                  dashboard.notice.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-rose-200 bg-rose-50 text-rose-900"
                }`}
              >
                {dashboard.notice.type === "success" ? (
                  <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle size={16} className="shrink-0 text-rose-600" />
                )}
                <span>{dashboard.notice.text}</span>
              </div>
            )}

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
