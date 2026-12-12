"use client";

import Link from "next/link";
import { CheckCircle2, HelpCircle, ShieldCheck, Zap } from "lucide-react";
import { CATEGORY_SHORTCUTS, WORKFLOW_STEPS } from "./assistant-types";

export function AssistantSidebar() {
  return (
    <aside className="space-y-5 lg:col-span-4">
      {/* Card 1: 3-Step Booking Workflow */}
      <div className="rounded-3xl border border-gray-200/85 bg-white p-6 shadow-[0_4px_20px_rgba(17,15,28,0.05)]">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#FFEFF0] text-[#ef5360]">
            <Zap size={16} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#2B212B]">Quy trình đặt vé thông minh</h2>
            <p className="text-[11px] text-gray-500">Nhanh chóng, chính xác &amp; minh bạch</p>
          </div>
        </div>

        <div className="space-y-4">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-[#FAF9FC] p-3.5"
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ef5360] text-[11px] font-extrabold text-white">
                {item.step}
              </span>
              <div>
                <h3 className="text-xs font-bold text-[#2B212B]">{item.title}</h3>
                <p className="mt-1 text-[11.5px] leading-relaxed text-gray-600">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Card 2: Security & Human-in-the-Loop Guarantee */}
      <div className="rounded-3xl border border-[#f3d5ce] bg-gradient-to-br from-[#fff5f6] via-white to-[#fff9f2] p-6 shadow-2xs">
        <div className="mb-3.5 flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
            <ShieldCheck size={17} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#2B212B]">Bảo mật &amp; Kiểm soát</h2>
            <p className="text-[11px] text-gray-500">Chuẩn an toàn giao dịch TixFlow</p>
          </div>
        </div>

        <ul className="space-y-2.5 text-xs text-gray-600">
          <li className="flex items-start gap-2">
            <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
            <span>
              <strong>Không tự động giữ vé:</strong> AI chỉ tra cứu và lập bảng tạm tính; vé
              chỉ được khóa khi bạn nhấn nút xác nhận.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
            <span>
              <strong>Chống tạo đơn trùng:</strong> Mỗi đề xuất giữ vé được gắn chữ ký số
              (Idempotency Nonce) gắn riêng với tài khoản của bạn.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
            <span>
              <strong>Bảo vệ giá vé:</strong> Nếu giá vé thay đổi trước lúc xác nhận, hệ thống
              sẽ cảnh báo ngay thay vì tự động trừ tiền.
            </span>
          </li>
        </ul>
      </div>

      {/* Card 3: Quick Event Category Shortcuts */}
      <div className="rounded-3xl border border-gray-200/85 bg-white p-6 shadow-2xs">
        <div className="mb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HelpCircle size={15} className="text-[#ef5360]" />
            <h2 className="text-sm font-bold text-[#2B212B]">Danh mục sự kiện nổi bật</h2>
          </div>
          <Link
            href="/events"
            className="text-xs font-semibold text-[#ef5360] hover:underline"
          >
            Tất cả
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {CATEGORY_SHORTCUTS.map((cat) => (
            <Link
              key={cat.label}
              href={cat.href}
              className="flex items-center gap-2 rounded-xl border border-gray-100 bg-[#FAF9FC] px-3 py-2 text-xs font-medium text-gray-700 transition-all hover:border-[#ef5360]/40 hover:bg-[#FFF5F6] hover:text-[#ef5360]"
            >
              <span className="text-[#ef5360]">{cat.icon}</span>
              <span className="truncate">{cat.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
