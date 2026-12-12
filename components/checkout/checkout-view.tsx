"use client";

import type { Event, TicketType } from "@/lib/mock/events";
import { WaitingRoomPanel } from "@/components/checkout/waiting-room-panel";
import {
  CheckoutAttendeeSection,
  CheckoutHeader,
} from "@/components/checkout/checkout-attendee-section";
import { CheckoutPaymentSection } from "@/components/checkout/checkout-payment-section";
import { CheckoutOrderSummary } from "@/components/checkout/checkout-order-summary";
import { useCheckoutSession } from "@/components/checkout/use-checkout-session";

interface CheckoutViewProps {
  event: Event;
  ticket: TicketType;
  quantity: number;
  sessionId?: string;
  ticketId?: string;
  inventoryMode?: "GeneralAdmission" | "ReservedSeating";
  seatIds?: string[];
  existingHoldId?: string;
  rawItems?: string;
  promoCode?: string;
  roundLabel?: string;
  zoneLabel?: string;
  seatLabels?: string[];
  addonsLabel?: string;
}

export function CheckoutView({
  event,
  ticket,
  quantity,
  sessionId,
  ticketId = ticket.id,
  inventoryMode = ticket.inventoryMode ?? "GeneralAdmission",
  seatIds = [],
  existingHoldId,
  rawItems,
  promoCode,
  roundLabel,
  zoneLabel,
  seatLabels,
  addonsLabel,
}: CheckoutViewProps) {
  const session = useCheckoutSession({
    event,
    ticket,
    quantity,
    sessionId,
    ticketId,
    inventoryMode,
    seatIds,
    existingHoldId,
    rawItems,
    promoCode,
  });

  return (
    <main className="min-h-screen bg-[#FDFCFD] pb-20 pt-6 sm:pt-8">
      <div className="container max-w-5xl">
        <CheckoutHeader
          eventSlug={event.slug}
          eventTitle={event.title}
          isFreeRegistration={session.isFreeRegistration}
          hasActiveHold={session.hasActiveHold}
          timeFormatted={session.timeFormatted}
        />

        {!existingHoldId && (
          <WaitingRoomPanel {...session.waitingRoom} eventHref={`/events/${event.slug}`} />
        )}

        {/* Main Checkout Form */}
        <form onSubmit={session.completeOrder} className="grid gap-8 lg:grid-cols-[1fr_360px]">
          {session.checkoutError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 lg:col-span-2"
            >
              <span className="flex-1 font-medium">{session.checkoutError}</span>
              <button
                type="button"
                onClick={session.dismissCheckoutError}
                className="rounded-lg bg-red-100 px-3 py-1 font-semibold text-red-800 transition hover:bg-red-200"
              >
                {existingHoldId ? "Chọn lại vé mới" : "Thử lại"}
              </button>
            </div>
          )}

          {/* Left Form: Attendee Info & Payment */}
          <div className="space-y-6">
            {/* 1. Attendee Information */}
            <CheckoutAttendeeSection
              attendee={session.attendee}
              onUpdateAttendee={session.updateAttendee}
              profileLoading={session.profileLoading}
              isPrefilledFromAccount={session.isPrefilledFromAccount}
              phoneDiffersFromAccount={session.phoneDiffersFromAccount}
              savedPhone={session.savedPhone}
              savePhoneToAccount={session.savePhoneToAccount}
              onSavePhoneToAccountChange={session.setSavePhoneToAccount}
            />

            {/* 2. Payment Method (shown for paid orders or backend hold orders) */}
            <CheckoutPaymentSection
              showPaymentMethods={!session.isFreeRegistration || Boolean(sessionId)}
              payment={session.payment}
              onPaymentChange={session.setPayment}
              mockOutcome={session.mockOutcome}
              onMockOutcomeChange={session.setMockOutcome}
            />
          </div>

          {/* Right Sticky Order Summary */}
          <CheckoutOrderSummary
            event={event}
            cartLines={session.cartLines}
            currency={session.currency}
            roundLabel={roundLabel}
            zoneLabel={zoneLabel}
            seatLabels={seatLabels}
            addonsLabel={addonsLabel}
            appliedPromoRule={session.appliedPromoRule}
            discountAmount={session.discountAmount}
            isVatExclusive={session.isVatExclusive}
            vatRate={session.vatRate}
            exclusiveVatAmount={session.exclusiveVatAmount}
            displayedTotal={session.displayedTotal}
            isFreeRegistration={session.isFreeRegistration}
            submitting={session.submitting}
            waitingForTurn={session.waitingForTurn}
            submitDisabled={session.submitDisabled}
          />
        </form>
      </div>
    </main>
  );
}
