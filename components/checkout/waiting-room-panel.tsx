"use client";

import Link from "next/link";
import { AlertCircle, Clock3, Ticket } from "lucide-react";
import type { WaitingRoomState } from "@/lib/waiting-room";
import {
  getWaitingRoomCopy,
  TurnstileChallenge,
} from "@/components/checkout/waiting-room-challenge";

interface Props extends WaitingRoomState {
  retry(): void;
  leave(): Promise<void>;
  submitChallenge(token: string): void;
  eventHref?: string;
}

export function WaitingRoomPanel({
  phase,
  positionEstimate,
  expiresAtUnixMs,
  message,
  challengeSiteKey,
  retry,
  leave,
  submitChallenge,
  eventHref,
}: Props) {
  if (phase === "idle" || phase === "direct") return null;

  const waiting = phase === "waiting";
  const { title, description, tone } = getWaitingRoomCopy({
    phase,
    positionEstimate,
    expiresAtUnixMs,
    message,
  });

  const toneClass =
    tone === "admitted"
      ? "border-emerald-200 bg-emerald-50"
      : tone === "problem"
        ? "border-amber-200 bg-amber-50"
        : "border-rose-200 bg-rose-50";

  return (
    <section
      aria-label="Phòng chờ mua vé"
      role="status"
      className={`mb-5 rounded-2xl border p-4 sm:p-5 ${toneClass}`}
    >
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#ef5360]">
          {tone === "problem" ? (
            <AlertCircle size={18} />
          ) : tone === "admitted" ? (
            <Ticket size={18} />
          ) : (
            <Clock3 size={18} />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-[#2B212B]">{title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-gray-700">{description}</p>
          {phase === "challenge" && challengeSiteKey && (
            <TurnstileChallenge siteKey={challengeSiteKey} onSolved={submitChallenge} />
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {(phase === "expired" || phase === "unavailable") && (
              <button
                type="button"
                onClick={retry}
                className="rounded-full bg-[#ef5360] px-4 py-2 text-xs font-semibold text-white hover:bg-[#df3c4b]"
              >
                {phase === "expired" ? "Vào lại hàng chờ" : "Thử kết nối lại"}
              </button>
            )}
            {waiting && (
              <button
                type="button"
                onClick={() => void leave()}
                className="rounded-full border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Rời hàng chờ
              </button>
            )}
            {phase === "rejected" && eventHref && (
              <Link
                href={eventHref}
                className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#ef5360]"
              >
                Xem lại sự kiện
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
