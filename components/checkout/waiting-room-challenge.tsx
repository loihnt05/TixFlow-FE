"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";
import type { WaitingRoomState } from "@/lib/waiting-room";

declare global {
  interface Window {
    turnstile?: {
      render(
        element: HTMLElement,
        options: {
          sitekey: string;
          action: string;
          callback(token: string): void;
        },
      ): string;
      remove(widgetId: string): void;
    };
  }
}

export interface WaitingRoomCopy {
  title: string;
  description: string;
  tone: "admitted" | "problem" | "queue";
}

export function getWaitingRoomCopy({
  phase,
  positionEstimate,
  expiresAtUnixMs,
  message,
}: Pick<
  WaitingRoomState,
  "phase" | "positionEstimate" | "expiresAtUnixMs" | "message"
>): WaitingRoomCopy {
  const admitted = phase === "admitted";
  const problem =
    phase === "unavailable" ||
    phase === "expired" ||
    phase === "rejected" ||
    phase === "consumed";

  const title =
    phase === "checking"
      ? "Đang kiểm tra phòng chờ…"
      : phase === "waiting"
        ? "Bạn đang ở trong hàng chờ"
        : admitted
          ? "Đã đến lượt tạo Hold"
          : phase === "challenge"
            ? "Xác minh lượt vào hàng chờ"
            : phase === "unavailable"
              ? "Phòng chờ tạm gián đoạn"
              : phase === "rejected"
                ? "Suất diễn không còn mở bán"
                : phase === "consumed"
                  ? "Lượt đã được sử dụng"
                  : "Lượt chờ đã hết hạn";

  const description =
    phase === "waiting"
      ? `Vị trí ước lượng: ${positionEstimate ?? "đang cập nhật"}. Vị trí có thể thay đổi; trang sẽ tự cập nhật.`
      : admitted
        ? `Bạn có thể tiếp tục. Lượt có hiệu lực đến ${
            expiresAtUnixMs
              ? new Date(expiresAtUnixMs).toLocaleTimeString("vi-VN")
              : "trong ít phút"
          }. Lượt này không bảo đảm còn vé.`
        : (message ?? (phase === "checking" ? "Đang nối lại lượt chờ của bạn nếu có." : ""));

  return {
    title,
    description,
    tone: admitted ? "admitted" : problem ? "problem" : "queue",
  };
}

export function TurnstileChallenge({
  siteKey,
  onSolved,
}: {
  siteKey: string;
  onSolved(token: string): void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);
  const solved = useRef(onSolved);
  solved.current = onSolved;

  const render = useCallback(() => {
    if (!container.current || widget.current || !window.turnstile) return;
    widget.current = window.turnstile.render(container.current, {
      sitekey: siteKey,
      action: "waiting_room",
      callback: (token) => solved.current(token),
    });
  }, [siteKey]);

  useEffect(() => {
    render();
    return () => {
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = undefined;
    };
  }, [render]);

  return (
    <div className="mt-3">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={render}
      />
      <div ref={container} aria-label="Xác minh khách mua vé" />
    </div>
  );
}
