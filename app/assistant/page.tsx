"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Compass,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useKeycloakAuth } from "@/components/auth-provider";
import { AssistantMessageFeed } from "@/components/assistant/assistant-message-feed";
import { AssistantProposalCards } from "@/components/assistant/assistant-proposal-cards";
import { AssistantComposer } from "@/components/assistant/assistant-composer";
import { AssistantSidebar } from "@/components/assistant/assistant-sidebar";
import {
  AssistantNonCustomerNotice,
  AssistantUnauthenticatedCard,
} from "@/components/assistant/assistant-auth-gate";
import { useAssistantChat } from "@/components/assistant/use-assistant-chat";

export default function AssistantPage() {
  const auth = useKeycloakAuth();
  // A new subject mounts a fresh chat. Tokens and messages never persist across accounts.
  return <AssistantChat key={String(auth.tokenParsed?.sub ?? "anonymous")} />;
}

function AssistantChat() {
  const auth = useKeycloakAuth();
  const chat = useAssistantChat();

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

              {isCustomer && chat.turns.length > 0 && (
                <button
                  type="button"
                  disabled={chat.busy}
                  onClick={chat.resetConversation}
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
                    disabled={chat.busy}
                    onClick={chat.resetConversation}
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
                  turns={chat.turns}
                  busy={chat.busy}
                  chatEndRef={chat.chatEndRef}
                  onSelectPrompt={(prompt) => void chat.submitMessage(prompt)}
                />

                {/* Proposal / Hold Confirmation Boarding-Pass Cards */}
                <AssistantProposalCards
                  proposals={chat.proposals}
                  now={chat.now}
                  activeSessionId={chat.activeSessionId}
                  attemptedConfirmations={chat.attemptedConfirmations}
                  busy={chat.busy}
                  waitingRoom={chat.waitingRoom}
                  onConfirm={chat.confirm}
                  onRefresh={chat.refreshProposal}
                  onDismissAll={chat.dismissProposals}
                />

                {/* Hold Confirmed Banner, Error Banner, and Composer Form */}
                <AssistantComposer
                  message={chat.message}
                  onMessageChange={chat.setMessage}
                  busy={chat.busy}
                  checkout={chat.checkout}
                  error={chat.error}
                  onSubmit={chat.send}
                  onKeyDown={chat.handleKeyDown}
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
