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
import { VIETNAM_TIME_ZONE } from "@/lib/catalog";
import type { AdminNotice, AdminTab } from "./use-admin-dashboard";

export const ADMIN_TABS: { key: AdminTab; label: string; Icon: typeof BarChart3 }[] = [
  { key: "overview", label: "Tổng quan toàn sàn", Icon: BarChart3 },
  { key: "organizers", label: "Nhà tổ chức (Organizers)", Icon: Building2 },
  { key: "events", label: "Kiểm duyệt Sự kiện", Icon: CalendarDays },
  { key: "orders", label: "Đơn hàng toàn sàn", Icon: Ticket },
  { key: "attendees", label: "Vé & Check-in", Icon: ShieldCheck },
  { key: "users", label: "Tài khoản (Users)", Icon: Users },
];

export function AdminSidebarNav({
  activeTab,
  onSelectTab,
}: {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
}) {
  return (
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
        {ADMIN_TABS.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => onSelectTab(key)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
              activeTab === key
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
  );
}

export function AdminTabHeader({
  activeTab,
  onRefresh,
}: {
  activeTab: AdminTab;
  onRefresh: () => void;
}) {
  const title = ADMIN_TABS.find((t) => t.key === activeTab)?.label;

  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="eyebrow">Quản trị hệ thống · {VIETNAM_TIME_ZONE} (GMT+7)</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">{title}</h1>
      </div>
      <button
        type="button"
        onClick={onRefresh}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        <RefreshCw size={13} />
        Đồng bộ dữ liệu DB
      </button>
    </div>
  );
}

export function AdminNoticeBanner({ notice }: { notice: AdminNotice | null }) {
  if (!notice) return null;

  return (
    <div
      role="status"
      className={`mb-5 flex items-center gap-2.5 rounded-2xl border p-4 text-xs font-semibold ${
        notice.type === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : "border-rose-200 bg-rose-50 text-rose-900"
      }`}
    >
      {notice.type === "success" ? (
        <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
      ) : (
        <AlertCircle size={16} className="shrink-0 text-rose-600" />
      )}
      <span>{notice.text}</span>
    </div>
  );
}
