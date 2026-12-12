"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronRight,
  Lock,
  Sparkles,
  Ticket,
} from "lucide-react";
import { SUGGESTED_PROMPTS } from "./assistant-types";

export function AssistantUnauthenticatedCard({
  authReady,
  onLogin,
}: {
  authReady: boolean;
  onLogin: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-gray-200/90 bg-white shadow-[0_12px_36px_-8px_rgba(17,15,28,0.08)]">
      {/* Top Preview Header Bar */}
      <div className="flex items-center justify-between border-b border-gray-100 bg-gradient-to-r from-[#2B212B] via-[#382738] to-[#2B212B] px-6 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#ef5360] to-[#f8a846] text-white shadow-sm">
            <Bot size={19} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight">
                TixFlow Booking Assistant
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Online
              </span>
            </div>
            <p className="text-[11px] text-white/70">
              Hỗ trợ tra cứu lịch diễn, kiểm tra ghế trống &amp; giữ vé tức thì
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/90">
          <Lock size={12} className="text-[#ff858f]" />
          Customer Protected
        </span>
      </div>

      <div className="p-6 sm:p-8">
        {/* Interactive Demo Conversation Preview */}
        <div className="rounded-2xl border border-gray-100 bg-[#FAF9FC] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            <span>Mô phỏng trải nghiệm đặt vé cùng AI</span>
            <span>Tự động kiểm tra tồn kho</span>
          </div>

          {/* Sample User Message */}
          <div className="flex justify-end">
            <div className="max-w-md rounded-2xl rounded-tr-xs bg-gradient-to-r from-[#ef5360] to-[#f26659] px-4 py-3 text-xs sm:text-[13.5px] font-medium text-white shadow-xs">
              &ldquo;Tìm giúp mình sự kiện âm nhạc cuối tuần này tại TP.HCM và chuẩn bị 2
              vé Standard.&rdquo;
            </div>
          </div>

          {/* Sample Assistant Reply + Ticket Preview */}
          <div className="flex items-start gap-3">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#FFEFF0] text-[#ef5360]">
              <Sparkles size={16} />
            </div>
            <div className="min-w-0 flex-1 space-y-3">
              <div className="rounded-2xl rounded-tl-xs border border-gray-200/80 bg-white p-3.5 text-xs sm:text-[13px] leading-relaxed text-[#2B212B] shadow-2xs">
                Mình tìm thấy <strong>Saigon Indie Music Weekend</strong> tại{" "}
                <strong>Saigon Riverside Center</strong>. Hạng vé{" "}
                <strong>General Admission</strong> hiện còn vé. Mình đã chuẩn bị phiếu giữ
                2 vé bên dưới để bạn kiểm tra và xác nhận:
              </div>

              {/* Mini Mock Ticket Voucher */}
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#ffd2d6] bg-gradient-to-r from-[#fff7f8] to-white p-3.5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#ef5360] text-white">
                    <Ticket size={18} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#2B212B]">
                      Saigon Indie Music Weekend · 2 vé General Admission
                    </div>
                    <div className="text-[11px] text-gray-500">
                      Tổng tạm tính: <strong className="text-[#ef5360]">700.000 ₫</strong>{" "}
                      · Giữ chỗ trong 10 phút sau khi xác nhận
                    </div>
                  </div>
                </div>
                <span className="inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                  <CheckCircle2 size={12} />
                  Sẵn sàng xác nhận
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sign-In Call-To-Action Box */}
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-[#ffd6da] bg-gradient-to-b from-[#fff5f6] to-white p-6 text-center">
          <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[#ef5360]/10 text-[#ef5360]">
            <Lock size={22} />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#2B212B]">
            Đăng nhập tài khoản để bắt đầu trò chuyện
          </h2>
          <p className="mt-1.5 max-w-md text-xs sm:text-sm text-gray-600">
            Phiên trò chuyện và mã xác nhận giữ vé được bảo mật riêng cho từng tài khoản
            Customer trên TixFlow.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={!authReady}
              onClick={onLogin}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ef5360] to-[#f46b55] px-7 py-3 text-sm font-bold text-white shadow-[0_8px_22px_rgba(239,83,96,0.34)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(239,83,96,0.42)] active:scale-95 disabled:opacity-50"
            >
              <Sparkles size={17} />
              <span>Đăng nhập để trò chuyện</span>
            </button>

            <Link
              href="/events"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-gray-200 bg-white px-5 py-3 text-xs sm:text-sm font-semibold text-gray-700 transition-colors hover:border-[#ef5360] hover:text-[#ef5360]"
            >
              <span>Xem danh sách sự kiện</span>
              <ChevronRight size={15} />
            </Link>
          </div>
        </div>

        {/* Sample Prompt Chips Preview */}
        <div className="mt-6">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
            Các yêu cầu phổ biến bạn có thể hỏi ngay sau khi đăng nhập
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SUGGESTED_PROMPTS.slice(0, 4).map((item) => (
              <button
                key={item.label}
                type="button"
                disabled={!authReady}
                onClick={onLogin}
                className="group flex items-center justify-between gap-2 rounded-xl border border-gray-200/80 bg-white px-3.5 py-2.5 text-left text-xs text-gray-700 transition-all hover:border-[#ef5360]/50 hover:bg-[#fff8f8]"
              >
                <span className="truncate font-medium group-hover:text-[#ef5360]">
                  &ldquo;{item.prompt}&rdquo;
                </span>
                <ChevronRight
                  size={14}
                  className="shrink-0 text-gray-400 group-hover:text-[#ef5360]"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AssistantNonCustomerNotice() {
  return (
    <div className="overflow-hidden rounded-3xl border border-amber-200 bg-white p-7 sm:p-9 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
          <AlertCircle size={24} />
        </div>
        <div className="space-y-2">
          <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-800">
            Giới hạn quyền truy cập
          </span>
          <p role="alert" className="text-lg font-bold text-[#2B212B]">
            Trợ lý đặt vé dành cho tài khoản Customer.
          </p>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            Tài khoản hiện tại của bạn đang đăng nhập với vai trò quản trị / nhà tổ chức.
            Để sử dụng trợ lý giữ vé và thanh toán, vui lòng chuyển sang tài khoản khách
            hàng (Customer) hoặc duyệt trực tiếp danh mục sự kiện.
          </p>
          <div className="pt-3 flex flex-wrap gap-3">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 rounded-full bg-[#ef5360] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-[#ec3746]"
            >
              <span>Khám phá Sự kiện</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              href="/organizer"
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-gray-700 hover:border-[#ef5360] hover:text-[#ef5360]"
            >
              <span>Về trang Organizer</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
