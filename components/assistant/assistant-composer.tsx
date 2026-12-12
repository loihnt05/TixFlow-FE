"use client";

import Link from "next/link";
import type { FormEvent, KeyboardEvent } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Send } from "lucide-react";

interface AssistantComposerProps {
  message: string;
  onMessageChange: (value: string) => void;
  busy: boolean;
  checkout?: string;
  error: string;
  onSubmit: (e: FormEvent) => Promise<void>;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
}

export function AssistantComposer({
  message,
  onMessageChange,
  busy,
  checkout,
  error,
  onSubmit,
  onKeyDown,
}: AssistantComposerProps) {
  return (
    <>
      {/* Checkout Hold Confirmed Banner */}
      {checkout && (
        <div className="border-t border-emerald-200 bg-emerald-50/90 px-5 py-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-emerald-950">
                  Vé của bạn đã được giữ thành công!
                </p>
                <p className="text-[11px] text-emerald-700">
                  Hoàn tất thanh toán trước khi hết thời gian giữ vé.
                </p>
              </div>
            </div>

            <Link
              href={checkout}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#ef5360] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition-all hover:bg-[#ec3746]"
            >
              <span>Tiếp tục thanh toán</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      )}

      {/* Error Alert Banner */}
      {error && (
        <div className="border-t border-red-200 bg-red-50 px-5 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-red-700">
            <AlertCircle size={16} className="shrink-0" />
            <p role="alert">{error}</p>
          </div>
        </div>
      )}

      {/* Message Composer Form */}
      <form
        onSubmit={(e) => void onSubmit(e)}
        className="border-t border-gray-200/80 bg-white p-4 sm:p-5"
      >
        <label className="sr-only" htmlFor="assistant-message">
          Tin nhắn
        </label>
        <div className="flex items-end gap-3 rounded-2xl border border-gray-200 bg-[#FAF9FC] p-2.5 transition-all focus-within:border-[#ef5360] focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(239,83,96,0.12)]">
          <textarea
            id="assistant-message"
            required
            maxLength={2000}
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ví dụ: Tìm sự kiện âm nhạc tại TP.HCM hoặc kiểm tra giá vé..."
            rows={2}
            disabled={busy}
            className="min-w-0 flex-1 resize-none border-none bg-transparent px-2 py-1 text-xs sm:text-sm text-[#2B212B] placeholder:text-gray-400 focus:outline-none"
          />

          <button
            type="submit"
            disabled={busy || !message.trim()}
            aria-label="Gửi tin nhắn"
            className="inline-flex h-10 w-10 sm:h-11 sm:w-auto sm:px-5 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#ef5360] text-xs sm:text-sm font-bold text-white shadow-[0_4px_12px_rgba(239,83,96,0.28)] transition-all hover:bg-[#ec3746] disabled:opacity-45"
          >
            <Send size={17} />
            <span className="hidden sm:inline">Gửi</span>
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-gray-400">
          <span>Nhấn Enter để gửi · Shift + Enter để xuống dòng</span>
          <span>{message.length} / 2000 ký tự</span>
        </div>
      </form>
    </>
  );
}
