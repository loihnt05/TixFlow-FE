"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useKeycloakAuth } from "@/components/auth-provider";
import { ApiError, useApi } from "@/lib/api";
import { useWaitingRoom } from "@/lib/waiting-room";
import {
  Sparkles,
  ShieldCheck,
  RotateCcw,
  ArrowRight,
  Bot,
  Compass,
} from "lucide-react";
import type { Proposal, Reply, Turn } from "@/components/assistant/assistant-types";
import { AssistantMessageFeed } from "@/components/assistant/assistant-message-feed";
import { AssistantProposalCards } from "@/components/assistant/assistant-proposal-cards";
import { AssistantComposer } from "@/components/assistant/assistant-composer";
import { AssistantSidebar } from "@/components/assistant/assistant-sidebar";
import {
  AssistantNonCustomerNotice,
  AssistantUnauthenticatedCard,
} from "@/components/assistant/assistant-auth-gate";

export default function AssistantPage() {
  const auth = useKeycloakAuth();
  // A new subject mounts a fresh chat. Tokens and messages never persist across accounts.
  return <AssistantChat key={String(auth.tokenParsed?.sub ?? "anonymous")} />;
}

function AssistantChat() {
  const auth = useKeycloakAuth();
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
    if (!alreadyAttempted && (!(["direct", "admitted"].includes(waitingRoom.phase)) ||
      (waitingRoom.phase === "admitted" && (!waitingRoom.admissionToken ||
        (waitingRoom.expiresAtUnixMs ?? 0) <= Date.now() + 3000)))) {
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
            ...(waitingRoom.phase === "admitted" ? { admissionToken: waitingRoom.admissionToken } : {}),
          }),
        }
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
      if (cause instanceof ApiError && ["WAITING_ROOM_REQUIRED", "ADMISSION_INVALID", "ADMISSION_EXPIRED",
        "ADMISSION_INTENT_CONFLICT"].includes(cause.code ?? "")) {
        setAttemptedConfirmations((current) => current.filter((token) => token !== proposal.confirmationToken));
        waitingRoom.retry();
      }
      if (!controller.signal.aborted) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Chưa xác nhận được kết quả. Hãy thử lại cùng yêu cầu."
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
        body: JSON.stringify({ eventId: p.eventId, sessionId: p.sessionId,
          ticketTypeId: p.ticketTypeId, quantity: p.quantity, seatIds: p.seatIds }),
      });
      setProposals((current) => current.map((item) => item === proposal ? fresh : item));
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

  const isCustomer = auth.authenticated && auth.roles.includes("Customer");

  return (
    <main className="ambient-page min-h-screen pb-16">
      {/* 1. Hero Header Banner with Zipevent Coral-Amber Signature Aesthetic */}
      <section className="relative overflow-hidden border-b border-[#f3d5ce]/70 bg-gradient-to-r from-[#fff3f4] via-[#fff8f5] to-[#fff4eb] pt-8 pb-8 sm:pt-10 sm:pb-10">
        {/* Ambient Decorative Radial Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#ef5360]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-64 w-96 rounded-full bg-[#f8a846]/12 blur-3xl"
        />

        <div className="container relative z-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ef5360] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-xs">
                  <Sparkles size={13} />
                  <span>TixFlow AI Concierge</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ef5360]/25 bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#2B212B] shadow-2xs">
                  <ShieldCheck size={13} className="text-emerald-600" />
                  <span>Xác nhận giữ vé 2 bước an toàn</span>
                </span>
              </div>

              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold tracking-tight text-[#2B212B] sm:text-3xl md:text-[34px]">
                  Trợ lý đặt vé
                </h1>
              </div>

              <p className="mt-2 text-xs sm:text-sm md:text-[15px] leading-relaxed text-[#4A4A4A]">
                Tìm sự kiện, kiểm tra vé và chuẩn bị lựa chọn. Bạn sẽ xem giá và xác nhận trước khi
                giữ vé.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/events"
                className="inline-flex items-center gap-2 rounded-full border border-[#ef5360] bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#d53f50] shadow-2xs transition-all duration-200 hover:bg-[#ef5360] hover:text-white hover:shadow-md"
              >
                <Compass size={16} />
                <span>Tìm và đặt vé tại trang Sự kiện</span>
                <ArrowRight size={15} />
              </Link>

              {isCustomer && turns.length > 0 && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={resetConversation}
                  className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-gray-700 shadow-2xs transition-all hover:border-[#ef5360] hover:text-[#ef5360] disabled:opacity-50"
                >
                  <RotateCcw size={15} />
                  <span>Cuộc trò chuyện mới</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Main 2-Column Concierge Studio */}
      <section className="container mt-7 sm:mt-9">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          {/* LEFT / MAIN STUDIO COLUMN (8 cols) */}
          <div className="lg:col-span-8">
            {!auth.authenticated ? (
              <AssistantUnauthenticatedCard
                authReady={auth.ready}
                onLogin={() => void auth.login("/assistant")}
              />
            ) : !auth.roles.includes("Customer") ? (
              <AssistantNonCustomerNotice />
            ) : (
              /* AUTHENTICATED CUSTOMER AI CHAT WORKSPACE */
              <div className="flex flex-col overflow-hidden rounded-3xl border border-gray-200/90 bg-white shadow-[0_14px_40px_-10px_rgba(17,15,28,0.09)]">
                {/* Workspace Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-gradient-to-r from-[#2B212B] via-[#382738] to-[#2B212B] px-5 py-3.5 text-white sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#ef5360] to-[#f8a846] text-white shadow-sm">
                      <Bot size={19} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">TixFlow AI Booking Concierge</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Sẵn sàng
                        </span>
                      </div>
                      <p className="text-[11px] text-white/70">
                        Phiên bảo mật theo tài khoản · Không tự động trừ tiền
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={resetConversation}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20 disabled:opacity-50"
                  >
                    <RotateCcw size={13} />
                    <span>Cuộc trò chuyện mới</span>
                  </button>
                </div>

                {/* Privacy & Safety Notice Strip */}
                <div className="flex items-center gap-2.5 border-b border-rose-100 bg-[#FFF8F8] px-5 py-2.5 text-xs text-gray-600 sm:px-6">
                  <ShieldCheck size={15} className="shrink-0 text-[#ef5360]" />
                  <p>
                    Nội dung bạn gửi và dữ liệu sự kiện liên quan được chuyển tới OpenAI để trả
                    lời. Không gửi mật khẩu hoặc thông tin thanh toán.
                  </p>
                </div>

                {/* Chat Log Stream */}
                <AssistantMessageFeed
                  turns={turns}
                  busy={busy}
                  chatEndRef={chatEndRef}
                  onSelectPrompt={(prompt) => void submitMessage(prompt)}
                />

                {/* Proposal / Hold Confirmation Boarding-Pass Cards */}
                <AssistantProposalCards
                  proposals={proposals}
                  now={now}
                  activeSessionId={activeSessionId}
                  attemptedConfirmations={attemptedConfirmations}
                  busy={busy}
                  waitingRoom={waitingRoom}
                  onConfirm={confirm}
                  onRefresh={refreshProposal}
                  onDismissAll={() => setProposals([])}
                />

                {/* Hold Confirmed Banner, Error Banner, and Composer Form */}
                <AssistantComposer
                  message={message}
                  onMessageChange={setMessage}
                  busy={busy}
                  checkout={checkout}
                  error={error}
                  onSubmit={send}
                  onKeyDown={handleKeyDown}
                />
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR COLUMN (4 cols) — Workflow, Guardrails & Quick Discovery */}
          <AssistantSidebar />
        </div>
      </section>
    </main>
  );
}
