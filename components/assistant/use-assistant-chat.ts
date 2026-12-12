"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ApiError, useApi } from "@/lib/api";
import { useWaitingRoom } from "@/lib/waiting-room";
import type { Proposal, Reply, Turn } from "@/components/assistant/assistant-types";

export function useAssistantChat() {
  const api = useApi();
  const [message, setMessage] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [conversationToken, setConversationToken] = useState<string>();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [attemptedConfirmations, setAttemptedConfirmations] = useState<string[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [checkout, setCheckout] = useState<string>();
  const waitingRoom = useWaitingRoom(activeSessionId, Boolean(activeSessionId) && !checkout);
  const [now, setNow] = useState(Date.now());
  const pending = useRef<AbortController | null>(null);
  const locked = useRef(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(timer);
      pending.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (turns.length > 0 || proposals.length > 0 || busy) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [turns.length, proposals.length, busy]);

  async function submitMessage(rawText: string) {
    const text = rawText.trim();
    if (!text || locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    setProposals([]);
    setAttemptedConfirmations([]);
    setActiveSessionId(undefined);
    setMessage("");

    const timeLabel = new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    setTurns((t) => [
      ...t,
      {
        role: "Bạn",
        text,
        timestamp: timeLabel,
        isUser: true,
      },
    ]);

    const controller = new AbortController();
    pending.current = controller;
    try {
      const reply = await api<Reply>("/api/v1/assistant/messages", {
        method: "POST",
        signal: controller.signal,
        body: JSON.stringify({ message: text, conversationToken }),
      });
      setConversationToken(reply.conversationToken);
      setProposals(reply.proposals);
      setActiveSessionId(reply.proposals[0]?.preview.sessionId);
      setTurns((t) => [
        ...t,
        {
          role: reply.fallback ? "TixFlow · AI tạm không khả dụng" : "TixFlow Assistant",
          text: reply.message,
          timestamp: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          isUser: false,
          isFallback: reply.fallback,
          toolsUsed: reply.toolsUsed,
        },
      ]);
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "Không thể gửi tin nhắn.");
      }
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    await submitMessage(message);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (message.trim() && !busy) {
        void submitMessage(message);
      }
    }
  }

  async function confirm(proposal: Proposal) {
    if (activeSessionId !== proposal.preview.sessionId) {
      setActiveSessionId(proposal.preview.sessionId);
      return;
    }
    const alreadyAttempted = attemptedConfirmations.includes(proposal.confirmationToken);
    if (
      !alreadyAttempted &&
      (!["direct", "admitted"].includes(waitingRoom.phase) ||
        (waitingRoom.phase === "admitted" &&
          (!waitingRoom.admissionToken ||
            (waitingRoom.expiresAtUnixMs ?? 0) <= Date.now() + 3000)))
    ) {
      setError("Hãy chờ đến lượt rồi xác nhận đề xuất còn hiệu lực.");
      return;
    }
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    const controller = new AbortController();
    pending.current = controller;
    setAttemptedConfirmations((current) => [...current, proposal.confirmationToken]);
    try {
      const result = await api<{ data: { id: string; expiresAtUtc: string } }>(
        "/api/v1/assistant/confirm-hold",
        {
          method: "POST",
          signal: controller.signal,
          body: JSON.stringify({
            confirmationToken: proposal.confirmationToken,
            confirmed: true,
            ...(waitingRoom.phase === "admitted"
              ? { admissionToken: waitingRoom.admissionToken }
              : {}),
          }),
        },
      );
      const p = proposal.preview;
      const query = new URLSearchParams({
        event: p.eventSlug,
        sessionId: p.sessionId,
        ticket: p.ticketTypeId,
        quantity: String(p.quantity),
        seats: p.seatIds.join(","),
        holdId: result.data.id,
      });
      setCheckout(`/checkout?${query}`);
      setProposals([]);
      setTurns((t) => [
        ...t,
        {
          role: "TixFlow",
          text: `Đã giữ vé đến ${new Date(result.data.expiresAtUtc).toLocaleString("vi-VN")}. Hãy tiếp tục sang thanh toán.`,
          timestamp: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          isUser: false,
        },
      ]);
    } catch (cause) {
      if (
        cause instanceof ApiError &&
        [
          "WAITING_ROOM_REQUIRED",
          "ADMISSION_INVALID",
          "ADMISSION_EXPIRED",
          "ADMISSION_INTENT_CONFLICT",
        ].includes(cause.code ?? "")
      ) {
        setAttemptedConfirmations((current) =>
          current.filter((token) => token !== proposal.confirmationToken),
        );
        waitingRoom.retry();
      }
      if (!controller.signal.aborted) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Chưa xác nhận được kết quả. Hãy thử lại cùng yêu cầu.",
        );
      }
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  async function refreshProposal(proposal: Proposal) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    try {
      const p = proposal.preview;
      const fresh = await api<Proposal>("/api/v1/assistant/prepare-hold", {
        method: "POST",
        body: JSON.stringify({
          eventId: p.eventId,
          sessionId: p.sessionId,
          ticketTypeId: p.ticketTypeId,
          quantity: p.quantity,
          seatIds: p.seatIds,
        }),
      });
      setProposals((current) => current.map((item) => (item === proposal ? fresh : item)));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể làm mới đề xuất.");
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  function resetConversation() {
    setTurns([]);
    setConversationToken(undefined);
    setProposals([]);
    setError("");
    setCheckout(undefined);
  }

  function dismissProposals() {
    setProposals([]);
  }

  return {
    message,
    setMessage,
    turns,
    proposals,
    attemptedConfirmations,
    activeSessionId,
    busy,
    error,
    checkout,
    waitingRoom,
    now,
    chatEndRef,
    submitMessage,
    send,
    handleKeyDown,
    confirm,
    refreshProposal,
    resetConversation,
    dismissProposals,
  };
}
