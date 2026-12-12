"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AlertCircle, BarChart3, Plus, RefreshCw } from "lucide-react";
import { VIETNAM_TIME_ZONE } from "@/lib/catalog";
import { ORGANIZER_NAV } from "./organizer-helpers";

interface OrganizerShellProps {
  section: string;
  eventSlug?: string;
  profileName?: string;
  activeTitle: string;
  showMissingProfileBanner: boolean;
  onRefresh: () => void;
  children: ReactNode;
}

export function OrganizerShell({
  section,
  eventSlug,
  profileName,
  activeTitle,
  showMissingProfileBanner,
  onRefresh,
  children,
}: OrganizerShellProps) {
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
                {profileName ?? "Workspace"}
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
                onClick={onRefresh}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw size={13} />
                Làm mới
              </button>
            </div>
          </div>

          {showMissingProfileBanner && (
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

          {children}
        </section>
      </div>
    </main>
  );
}
