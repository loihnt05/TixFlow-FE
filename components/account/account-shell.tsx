"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { Loader2, MapPin, QrCode, Ticket, X } from "lucide-react";
import { useKeycloakAuth } from "@/components/auth-provider";
import { AccountProvider, useAccount } from "@/components/account/account-context";
import {
  AccountHeaderCard,
  AccountSidebarNav,
  type AccountMenuKey,
} from "@/components/account/account-navigation";

function AccountShellInner({ children }: { children: React.ReactNode }) {
  const auth = useKeycloakAuth();
  const segment = useSelectedLayoutSegment();
  const {
    name,
    email,
    localUserId,
    profileRole,
    accountStatus,
    createdAtUtc,
    isCustomer,
    tickets,
    ticketsLoading,
    orders,
    ordersLoading,
    favoriteEvents,
    selectedTicket,
    ticketQr,
    qrLoading,
    qrError,
    closeTicketQr,
  } = useAccount();

  const activeTicketCount = tickets.filter((ticket) => ticket.status !== "cancelled").length;

  const badgeCountFor = (key: AccountMenuKey): number | undefined => {
    if (!isCustomer) return undefined;
    if (key === "tickets" && !ticketsLoading) return activeTicketCount;
    if (key === "orders" && !ordersLoading) return orders.length;
    if (key === "favorites") return favoriteEvents.length;
    return undefined;
  };

  const memberSubtitle = createdAtUtc
    ? `Member since ${new Date(createdAtUtc).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })}`
    : localUserId
      ? `Synced PostgreSQL profile • ${profileRole || "Member"}`
      : "Synchronizing account profile…";

  return (
    <main className="ambient-page min-h-screen pb-20 pt-8 sm:pt-10">
      <div className="container max-w-6xl">
        {/* Persistent Top Header Card */}
        <AccountHeaderCard
          name={name}
          email={email}
          accountStatus={accountStatus}
          profileRole={profileRole}
          memberSubtitle={memberSubtitle}
          isCustomer={isCustomer}
        />

        {/* Persistent Shell Grid + Right Outlet */}
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          {/* Persistent Left Sidebar Navigation */}
          <AccountSidebarNav
            isCustomer={isCustomer}
            segment={segment}
            badgeCountFor={badgeCountFor}
            onLogout={() => {
              void auth.logout();
            }}
          />

          {/* Outlet Container — only inner route segment swaps here */}
          <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-6 shadow-2xs sm:p-8">
            {children}
          </section>
        </div>
      </div>

      {/* e-Ticket QR Code Modal */}
      {selectedTicket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-2xs"
          onClick={closeTicketQr}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-[#FFEFF0]/40 px-6 py-4">
              <div className="flex items-center gap-2">
                <Ticket size={18} className="text-[#ef5360]" />
                <span className="text-xs font-bold text-[#ef5360]">
                  TixFlow Digital Ticket
                </span>
              </div>
              <button
                type="button"
                onClick={closeTicketQr}
                aria-label="Close ticket modal"
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Ticket Body */}
            <div className="p-6 text-center">
              <h3 className="text-base font-bold text-[#2B212B]">
                {selectedTicket.eventTitle}
              </h3>
              <p className="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-xs text-gray-500">
                {selectedTicket.venue && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} className="text-[#ef5360]" />
                    {selectedTicket.venue}
                  </span>
                )}
                <span>•</span>
                <span>{selectedTicket.ticketType}</span>
                {selectedTicket.seatLabel && (
                  <>
                    <span>•</span>
                    <span className="font-semibold text-[#2B212B]">
                      Seat {selectedTicket.seatLabel}
                    </span>
                  </>
                )}
              </p>

              {/* QR Code Container */}
              <div className="mx-auto my-5 flex min-h-52 w-56 flex-col items-center justify-center rounded-2xl border-2 border-gray-100 bg-white p-4 shadow-xs">
                {qrLoading ? (
                  <div className="flex flex-col items-center gap-2 text-xs text-gray-400">
                    <Loader2 size={24} className="animate-spin text-[#ef5360]" />
                    <span>Loading encrypted QR…</span>
                  </div>
                ) : qrError ? (
                  <div className="space-y-1.5 px-2 text-center">
                    <QrCode size={28} className="mx-auto text-gray-300" />
                    <p className="text-xs font-semibold text-rose-600">{qrError}</p>
                  </div>
                ) : ticketQr?.id === selectedTicket.id ? (
                  <img
                    src={ticketQr.image}
                    alt="Ticket QR code"
                    width={148}
                    height={148}
                  />
                ) : null}
                <span className="mt-2 break-all font-mono text-[10px] text-gray-400">
                  {selectedTicket.ticketCode}
                </span>
              </div>

              <div className="rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
                {selectedTicket.checkedIn
                  ? "This ticket has already been scanned at check-in."
                  : "Present this e-ticket to the staff at the entrance for check-in scanning."}
              </div>

              <button
                type="button"
                onClick={closeTicketQr}
                className="mt-5 w-full rounded-full bg-[#ef5360] py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#ec3746]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export function AccountShell({ children }: { children: React.ReactNode }) {
  const auth = useKeycloakAuth();
  return (
    <AccountProvider key={auth.tokenParsed?.sub ?? ""}>
      <AccountShellInner>{children}</AccountShellInner>
    </AccountProvider>
  );
}
