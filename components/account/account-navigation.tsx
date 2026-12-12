"use client";

import Link from "next/link";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Settings,
  Ticket,
  UserRound,
} from "lucide-react";

export const ACCOUNT_MENU = [
  { key: "profile", segment: null, label: "Profile", href: "/account", Icon: UserRound },
  { key: "tickets", segment: "tickets", label: "My Tickets", href: "/account/tickets", Icon: Ticket },
  {
    key: "orders",
    segment: "orders",
    label: "Order History",
    href: "/account/orders",
    Icon: LayoutDashboard,
  },
  {
    key: "favorites",
    segment: "favorites",
    label: "Saved Events",
    href: "/account/favorites",
    Icon: Heart,
  },
  {
    key: "settings",
    segment: "settings",
    label: "Settings",
    href: "/account/settings",
    Icon: Settings,
  },
] as const;

export type AccountMenuKey = (typeof ACCOUNT_MENU)[number]["key"];

interface AccountHeaderCardProps {
  name: string;
  email: string;
  accountStatus: string;
  profileRole: string;
  memberSubtitle: string;
  isCustomer: boolean;
}

export function AccountHeaderCard({
  name,
  email,
  accountStatus,
  profileRole,
  memberSubtitle,
  isCustomer,
}: AccountHeaderCardProps) {
  return (
    <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#ef5360] to-[#f8a846] text-2xl font-bold text-white shadow-md">
            {(name.trim().charAt(0) || "U").toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-bold text-[#2B212B] sm:text-2xl">
                {name || "Account"}
              </h1>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600">
                {accountStatus === "Active" ? "Verified Account" : accountStatus}
              </span>
              {profileRole && (
                <span className="rounded-full bg-[#FFEFF0] px-2.5 py-0.5 text-[10px] font-bold text-[#ef5360]">
                  {profileRole}
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-gray-500">{email}</p>
            <p className="mt-1 text-[11px] text-[#8E8E8E]">{memberSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isCustomer && (
            <Link
              href="/events"
              className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:border-[#ef5360] hover:text-[#ef5360]"
            >
              Discover Events
            </Link>
          )}
          {profileRole === "Organizer" && (
            <Link
              href="/organizer"
              className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:border-[#ef5360] hover:text-[#ef5360]"
            >
              Organizer Console
            </Link>
          )}
          {profileRole === "Admin" && (
            <Link
              href="/admin"
              className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:border-[#ef5360] hover:text-[#ef5360]"
            >
              Admin Console
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

interface AccountSidebarNavProps {
  isCustomer: boolean;
  segment: string | null;
  badgeCountFor: (key: AccountMenuKey) => number | undefined;
  onLogout: () => void;
}

export function AccountSidebarNav({
  isCustomer,
  segment,
  badgeCountFor,
  onLogout,
}: AccountSidebarNavProps) {
  const visibleMenu = ACCOUNT_MENU.filter(
    (item) => isCustomer || item.key === "profile" || item.key === "settings",
  );

  return (
    <aside className="h-fit space-y-1">
      <nav
        aria-label="Account sections"
        className="rounded-2xl border border-gray-100 bg-white p-2 shadow-2xs"
      >
        {visibleMenu.map((item) => {
          const Icon = item.Icon;
          const isActive = segment === item.segment;
          const badgeCount = badgeCountFor(item.key);
          return (
            <Link
              key={item.key}
              href={item.href}
              scroll={false}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-[#FFEFF0] text-[#ef5360]"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={16} />
                <span>{item.label}</span>
              </span>
              {badgeCount !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? "bg-[#ef5360]/15 text-[#ef5360]"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {badgeCount}
                </span>
              )}
            </Link>
          );
        })}

        <div className="my-1.5 border-t border-gray-100" />

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={16} />
          <span>Log Out</span>
        </button>
      </nav>
    </aside>
  );
}
