"use client";

import { AlertCircle, CheckCircle2, QrCode } from "lucide-react";
import { formatVietnamDateTime } from "@/lib/catalog";
import type {
  CheckInFeedback,
  CheckInParams,
  OrganizerSessionOption,
} from "./organizer-helpers";

interface OrganizerCheckInFormProps {
  allSessions: OrganizerSessionOption[];
  checkInFeedback: CheckInFeedback | null;
  onCheckInFeedbackChange: (feedback: CheckInFeedback | null) => void;
  manualSessionId: string;
  onManualSessionIdChange: (value: string) => void;
  manualCodeOrQr: string;
  onManualCodeOrQrChange: (value: string) => void;
  manualReason: string;
  onManualReasonChange: (value: string) => void;
  bypassWindow: boolean;
  onBypassWindowChange: (value: boolean) => void;
  manualSubmitting: boolean;
  onManualSubmittingChange: (value: boolean) => void;
  onPerformCheckIn: (params: CheckInParams) => Promise<void>;
}

export function OrganizerCheckInForm({
  allSessions,
  checkInFeedback,
  onCheckInFeedbackChange,
  manualSessionId,
  onManualSessionIdChange,
  manualCodeOrQr,
  onManualCodeOrQrChange,
  manualReason,
  onManualReasonChange,
  bypassWindow,
  onBypassWindowChange,
  manualSubmitting,
  onManualSubmittingChange,
  onPerformCheckIn,
}: OrganizerCheckInFormProps) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-50 text-[#e7653c]">
            <QrCode size={18} />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Trạm Check-in Vé & QR (Thời gian thực qua API)
            </h2>
            <p className="text-[11px] text-slate-500">
              Gửi trực tiếp tới{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5">POST /api/v1/check-ins</code> kèm{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5">Idempotency-Key</code> và lưu Audit Log.
            </p>
          </div>
        </div>
      </div>

      <form
        className="mt-4 grid gap-3 md:grid-cols-[1.2fr_1.2fr_1fr_auto]"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!manualSessionId) {
            onCheckInFeedbackChange({
              type: "error",
              message: "Vui lòng chọn phiên sự kiện (Session) cần check-in.",
            });
            return;
          }
          const rawInput = manualCodeOrQr.trim();
          if (!rawInput) {
            onCheckInFeedbackChange({
              type: "error",
              message: "Vui lòng nhập Mã vé (Ticket Code) hoặc chuỗi QR Token (tf1_...).",
            });
            return;
          }
          onManualSubmittingChange(true);
          try {
            const isQrToken = rawInput.startsWith("tf1_");
            await onPerformCheckIn({
              eventSessionId: manualSessionId,
              qrToken: isQrToken ? rawInput : undefined,
              ticketCode: isQrToken ? undefined : rawInput,
              reason: manualReason,
              bypassWindow,
            });
            onManualCodeOrQrChange("");
          } finally {
            onManualSubmittingChange(false);
          }
        }}
      >
        <label className="text-xs font-semibold text-slate-700">
          Phiên sự kiện (Session)
          <select
            value={manualSessionId}
            onChange={(e) => onManualSessionIdChange(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-normal"
          >
            <option value="">-- Chọn phiên sự kiện --</option>
            {allSessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.eventTitle} — {s.sessionName} ({formatVietnamDateTime(s.startsAtUtc)})
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs font-semibold text-slate-700">
          Mã vé (Ticket Code) hoặc QR Token
          <input
            value={manualCodeOrQr}
            onChange={(e) => onManualCodeOrQrChange(e.target.value)}
            placeholder="VD: TF-... hoặc tf1_..."
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 font-mono text-xs font-normal"
          />
        </label>

        <label className="text-xs font-semibold text-slate-700">
          Ghi chú / Lý do xác thực
          <input
            value={manualReason}
            onChange={(e) => onManualReasonChange(e.target.value)}
            placeholder="Lý do check-in..."
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs font-normal"
          />
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={manualSubmitting}
            className="button-primary !h-10 !px-5 !text-xs disabled:opacity-60"
          >
            {manualSubmitting ? "Đang xác thực..." : "Check-in ngay"}
          </button>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={bypassWindow}
            onChange={(e) => onBypassWindowChange(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-[#e7653c]"
          />
          <span>
            Cho phép check-in thủ công ngoài khung giờ phiên (
            <code className="text-[11px]">-60 phút → kết thúc</code>) để phục vụ demo / hỗ trợ khách sớm
          </span>
        </label>
      </div>

      {checkInFeedback && (
        <div
          role="status"
          className={`mt-3 flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
            checkInFeedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : checkInFeedback.type === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          {checkInFeedback.type === "success" ? (
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-current" />
          )}
          <div className="flex-1">
            {checkInFeedback.code && (
              <span className="mr-2 rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] font-bold">
                {checkInFeedback.code}
              </span>
            )}
            <span>{checkInFeedback.message}</span>
          </div>
        </div>
      )}
    </section>
  );
}
