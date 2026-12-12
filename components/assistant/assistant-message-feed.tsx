"use client";

import type { RefObject } from "react";
import { ArrowRight, Sparkles, User } from "lucide-react";
import { SUGGESTED_PROMPTS, type Turn } from "./assistant-types";

interface AssistantMessageFeedProps {
  turns: Turn[];
  busy: boolean;
  chatEndRef: RefObject<HTMLDivElement | null>;
  onSelectPrompt: (prompt: string) => void;
}

export function AssistantMessageFeed({
  turns,
  busy,
  chatEndRef,
  onSelectPrompt,
}: AssistantMessageFeedProps) {
  return (
    <div
      role="log"
      aria-live="polite"
      className="max-h-[540px] min-h-[380px] overflow-y-auto bg-[#FAF9FC] p-5 sm:p-6 space-y-5"
    >
      {turns.length === 0 && (
        <div className="space-y-5">
          {/* Welcome Greeting Bubble */}
          <div className="flex items-start gap-3.5">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#ef5360] to-[#f8a846] text-white shadow-xs">
              <Sparkles size={17} />
            </div>
            <div className="flex-1 rounded-2xl rounded-tl-xs border border-gray-200/80 bg-white p-5 shadow-2xs">
              <div className="mb-1 flex items-center gap-2">
                <span className="text-xs font-bold text-[#ef5360]">
                  TixFlow Assistant
                </span>
                <span className="text-[11px] text-gray-400">Trợ lý đặt vé AI</span>
              </div>
              <p className="text-sm leading-relaxed text-[#2B212B]">
                Bạn muốn tham gia sự kiện nào? Hãy cho mình biết tên, địa điểm hoặc
                ngày bạn muốn đi.
              </p>
            </div>
          </div>

          {/* Quick Starter Prompt Grid */}
          <div className="pl-0 sm:pl-12">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Gợi ý câu hỏi nhanh — bấm để gửi ngay
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SUGGESTED_PROMPTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={busy}
                  onClick={() => onSelectPrompt(item.prompt)}
                  className="group flex flex-col justify-between rounded-2xl border border-gray-200/85 bg-white p-3.5 text-left shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#ef5360]/50 hover:shadow-md disabled:opacity-50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-[#FFEFF0] px-2.5 py-0.5 text-[10px] font-bold text-[#ef5360]">
                      {item.category}
                    </span>
                    <ArrowRight
                      size={13}
                      className="text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#ef5360]"
                    />
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[#2B212B] group-hover:text-[#ef5360]">
                    {item.label}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-gray-500">
                    {item.prompt}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {turns.map((t, i) => (
        <div
          key={i}
          className={`flex items-start gap-3 ${
            t.isUser ? "flex-row-reverse" : "flex-row"
          }`}
        >
          {/* Avatar */}
          <div
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white shadow-2xs ${
              t.isUser
                ? "bg-[#2B212B]"
                : t.isFallback
                  ? "bg-amber-500"
                  : "bg-gradient-to-br from-[#ef5360] to-[#f8a846]"
            }`}
          >
            {t.isUser ? <User size={15} /> : <Sparkles size={15} />}
          </div>

          {/* Message Bubble */}
          <div
            className={`max-w-[85%] rounded-2xl p-4 shadow-2xs ${
              t.isUser
                ? "rounded-tr-xs bg-gradient-to-r from-[#ef5360] to-[#f26457] text-white"
                : t.isFallback
                  ? "rounded-tl-xs border border-amber-200 bg-amber-50/70 text-[#2B212B]"
                  : "rounded-tl-xs border border-gray-200/85 bg-white text-[#2B212B]"
            }`}
          >
            <div className="mb-1.5 flex items-center justify-between gap-4">
              <p
                className={`text-xs font-bold ${
                  t.isUser
                    ? "text-white/95"
                    : t.isFallback
                      ? "text-amber-800"
                      : "text-[#ef5360]"
                }`}
              >
                {t.role}
              </p>
              <span
                className={`text-[10px] ${
                  t.isUser ? "text-white/75" : "text-gray-400"
                }`}
              >
                {t.timestamp}
              </span>
            </div>

            <p className="whitespace-pre-wrap break-words text-xs sm:text-[13.5px] leading-relaxed">
              {t.text}
            </p>

            {t.toolsUsed && t.toolsUsed.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-gray-100 pt-2">
                <span className="text-[10px] font-medium text-gray-400">
                  Đã tra cứu:
                </span>
                {t.toolsUsed.map((tool, idx) => (
                  <span
                    key={`${tool}-${idx}`}
                    className="rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}

      {busy && (
        <div className="flex items-center gap-3">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#ef5360] to-[#f8a846] text-white">
            <Sparkles size={15} className="animate-spin" />
          </div>
          <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-tl-xs border border-gray-200 bg-white px-4 py-3 shadow-2xs">
            <span className="flex gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ef5360] animate-bounce" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#ef5360] animate-bounce [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#ef5360] animate-bounce [animation-delay:300ms]" />
            </span>
            <p role="status" className="text-xs font-medium text-gray-600">
              Đang xử lý…
            </p>
          </div>
        </div>
      )}

      <div ref={chatEndRef} />
    </div>
  );
}
