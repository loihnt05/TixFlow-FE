"use client";

import { Calendar, CheckCircle2, Clock, Ticket } from "lucide-react";
import type { useWaitingRoom } from "@/lib/waiting-room";
import { WaitingRoomPanel } from "@/components/checkout/waiting-room-panel";
import {
  formatAssistantMoney,
  formatTimeRemaining,
  type Proposal,
} from "./assistant-types";

interface AssistantProposalCardsProps {
  proposals: Proposal[];
  now: number;
  activeSessionId?: string;
  attemptedConfirmations: string[];
  busy: boolean;
  waitingRoom: ReturnType<typeof useWaitingRoom>;
  onConfirm: (proposal: Proposal) => Promise<void>;
  onRefresh: (proposal: Proposal) => Promise<void>;
  onDismissAll: () => void;
}

export function AssistantProposalCards({
  proposals,
  now,
  activeSessionId,
  attemptedConfirmations,
  busy,
  waitingRoom,
  onConfirm,
  onRefresh,
  onDismissAll,
}: AssistantProposalCardsProps) {
  if (proposals.length === 0) return null;

  return (
    <div className="border-t border-rose-100 bg-gradient-to-b from-[#fff5f6] to-white p-5 sm:p-6 space-y-4">
      <WaitingRoomPanel {...waitingRoom} />
      {proposals.map((proposal) => {
        const p = proposal.preview;
        const expired = now >= Date.parse(p.confirmBeforeUtc);
        const selected = activeSessionId === p.sessionId;
        const ready = selected && ["direct", "admitted"].includes(waitingRoom.phase);
        const canRetry = attemptedConfirmations.includes(proposal.confirmationToken);
        const countdown = formatTimeRemaining(p.confirmBeforeUtc, now);

        return (
          <section
            key={proposal.confirmationToken}
            aria-label="Xác nhận giữ vé"
            className="relative overflow-hidden rounded-2xl border-2 border-[#ef5360]/35 bg-white shadow-[0_10px_28px_rgba(239,83,96,0.12)]"
          >
            {/* Ticket Header Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#ef5360] to-[#f46b55] px-5 py-3 text-white">
              <h2 className="flex items-center gap-2 text-sm sm:text-base font-bold">
                <Ticket size={18} />
                <span>Kiểm tra lựa chọn</span>
              </h2>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1 text-xs font-semibold">
                <Clock size={13} />
                <span>
                  {expired ? "Đã hết hạn" : `Còn ${countdown} để xác nhận`}
                </span>
              </div>
            </div>

            {/* Ticket Body */}
            <div className="p-5 space-y-4">
              <div className="flex flex-col justify-between gap-4 border-b border-dashed border-gray-200 pb-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-base sm:text-lg font-extrabold text-[#2B212B]">
                    {p.eventName}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs sm:text-sm text-gray-600">
                    <Calendar size={14} className="text-[#ef5360] shrink-0" />
                    <span>
                      {p.sessionName} · {new Date(p.startsAtUtc).toLocaleString("vi-VN")}
                    </span>
                  </p>
                </div>

                <div className="rounded-xl bg-[#FFF5F6] px-4 py-2.5 text-left sm:text-right border border-[#ffd6da]">
                  <span className="text-[11px] font-medium text-gray-500">
                    Tổng thanh toán tạm tính
                  </span>
                  <p className="text-lg font-extrabold text-[#ef5360]">
                    Tổng: {formatAssistantMoney(p.totalAmount, p.currency)}
                  </p>
                </div>
              </div>

              {/* Ticket Breakdown Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs sm:text-sm">
                <div className="rounded-xl bg-gray-50 p-3">
                  <span className="text-[11px] font-semibold uppercase text-gray-400">
                    Hạng vé &amp; Số lượng
                  </span>
                  <p className="mt-0.5 font-semibold text-[#2B212B]">
                    {p.ticketName} · {p.quantity} vé ×{" "}
                    {formatAssistantMoney(p.unitPrice, p.currency)}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-3">
                  <span className="text-[11px] font-semibold uppercase text-gray-400">
                    Thời gian giữ chỗ
                  </span>
                  <p className="mt-0.5 font-semibold text-[#2B212B]">
                    Giữ trong {p.holdDurationMinutes} phút kể từ lúc xác nhận thành
                    công.
                  </p>
                </div>
              </div>

              {p.seats.length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3 text-xs sm:text-sm">
                  <p className="font-semibold text-[#2B212B]">
                    Ghế: {p.seats.join(", ")}
                  </p>
                </div>
              )}

              <p className="text-xs text-gray-500">
                Xác nhận trước{" "}
                {new Date(p.confirmBeforeUtc).toLocaleTimeString("vi-VN")}. Tồn vé có
                thể thay đổi.
              </p>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={busy || (selected && (expired || (!ready && !canRetry)))}
                  onClick={() => void onConfirm(proposal)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#ef5360] px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_6px_18px_rgba(239,83,96,0.3)] transition-all hover:bg-[#ec3746] disabled:opacity-50"
                >
                  <CheckCircle2 size={16} />
                  <span>
                    {!selected
                      ? "Chọn suất diễn này"
                      : expired
                        ? "Bản xác nhận đã hết hạn — hãy chọn lại"
                        : canRetry && !ready
                          ? "Kiểm tra lại kết quả"
                          : ready
                            ? "Xác nhận giữ vé"
                            : "Đang chờ lượt"}
                  </span>
                </button>

                {selected && expired && ready && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void onRefresh(proposal)}
                    className="rounded-full border border-[#ef5360] bg-white px-5 py-2.5 text-xs font-semibold text-[#ef5360]"
                  >
                    Làm mới đề xuất
                  </button>
                )}

                <button
                  type="button"
                  disabled={busy}
                  onClick={onDismissAll}
                  className="rounded-full border border-gray-200 bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-gray-600 transition-colors hover:border-gray-300 hover:bg-gray-50"
                >
                  Bỏ lựa chọn
                </button>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
