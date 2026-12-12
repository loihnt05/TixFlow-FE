"use client";

import Link from "next/link";
import { ChevronRight, Clock, UserCheck } from "lucide-react";

export interface AttendeeInfo {
  name: string;
  email: string;
  phone: string;
}

export type AttendeeField = keyof AttendeeInfo;

interface CheckoutHeaderProps {
  eventSlug: string;
  eventTitle: string;
  isFreeRegistration: boolean;
  hasActiveHold: boolean;
  timeFormatted: string;
}

export function CheckoutHeader({
  eventSlug,
  eventTitle,
  isFreeRegistration,
  hasActiveHold,
  timeFormatted,
}: CheckoutHeaderProps) {
  return (
    <>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-gray-500">
        <Link href="/" className="hover:text-[#ef5360]">
          Home
        </Link>
        <ChevronRight size={13} />
        <Link href={`/events/${eventSlug}`} className="hover:text-[#ef5360]">
          {eventTitle}
        </Link>
        <ChevronRight size={13} />
        <span className="font-semibold text-[#2B212B]">
          {isFreeRegistration ? "Registration" : "Checkout"}
        </span>
      </nav>

      {/* Header with Countdown Timer */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-red-100 bg-[#FFEFF0]/60 p-4 sm:flex-row sm:items-center sm:p-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#2B212B] sm:text-2xl">
            {isFreeRegistration
              ? "Complete Event Registration"
              : "Complete Order & Payment"}
          </h1>
          <p className="mt-0.5 text-xs text-gray-600">
            {isFreeRegistration
              ? "Confirm attendee details below to receive your instant QR registration pass."
              : "Please enter your details and complete payment before your reservation expires."}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-full bg-white px-4 py-2 shadow-2xs sm:self-center">
          <Clock size={16} className="text-[#ef5360]" />
          {hasActiveHold ? (
            <>
              <span className="text-xs text-gray-500">Time remaining:</span>
              <span className="font-mono text-sm font-bold text-[#ef5360]">
                {timeFormatted} min
              </span>
            </>
          ) : (
            <span className="text-xs text-gray-600">
              Thời gian giữ vé bắt đầu sau khi Hold được tạo.
            </span>
          )}
        </div>
      </div>
    </>
  );
}

interface CheckoutAttendeeSectionProps {
  attendee: AttendeeInfo;
  onUpdateAttendee: (field: AttendeeField, value: string) => void;
  profileLoading: boolean;
  isPrefilledFromAccount: boolean;
  phoneDiffersFromAccount: boolean;
  savedPhone: string;
  savePhoneToAccount: boolean;
  onSavePhoneToAccountChange: (checked: boolean) => void;
}

export function CheckoutAttendeeSection({
  attendee,
  onUpdateAttendee,
  profileLoading,
  isPrefilledFromAccount,
  phoneDiffersFromAccount,
  savedPhone,
  savePhoneToAccount,
  onSavePhoneToAccountChange,
}: CheckoutAttendeeSectionProps) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs sm:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ef5360] text-xs font-bold text-white">
          1
        </span>
        <h2 className="text-base font-bold text-[#2B212B]">Attendee Information</h2>
        {profileLoading ? (
          <span className="ml-auto text-[11px] text-gray-400">
            Loading your account details…
          </span>
        ) : isPrefilledFromAccount ? (
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
            <UserCheck size={12} />
            Filled from your account
          </span>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="attendee-name"
            className="block text-xs font-semibold text-gray-700"
          >
            Full Name *
          </label>
          <input
            id="attendee-name"
            required
            name="name"
            autoComplete="name"
            value={attendee.name}
            onChange={(e) => onUpdateAttendee("name", e.target.value)}
            placeholder="Enter attendee full name"
            className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-xs text-[#2B212B] outline-none transition-colors focus:border-[#ef5360] focus:ring-2 focus:ring-[#ef5360]/20 sm:text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="attendee-email"
            className="block text-xs font-semibold text-gray-700"
          >
            Email Address *
          </label>
          <input
            id="attendee-email"
            required
            type="email"
            name="email"
            autoComplete="email"
            value={attendee.email}
            onChange={(e) => onUpdateAttendee("email", e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-xs text-[#2B212B] outline-none transition-colors focus:border-[#ef5360] focus:ring-2 focus:ring-[#ef5360]/20 sm:text-sm"
          />
          <span className="mt-1 block text-[10px] text-gray-400">
            e-Tickets and receipts will be delivered to this email.
          </span>
        </div>

        <div>
          <label
            htmlFor="attendee-phone"
            className="block text-xs font-semibold text-gray-700"
          >
            Phone Number *
          </label>
          <input
            id="attendee-phone"
            required
            type="tel"
            name="phone"
            autoComplete="tel"
            value={attendee.phone}
            onChange={(e) => onUpdateAttendee("phone", e.target.value)}
            pattern="\+?[0-9 \(\)\.\-]{6,32}"
            title="Digits with optional +, spaces, (, ), . or -"
            placeholder="+84 9xx xxx xxx"
            className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-xs text-[#2B212B] outline-none transition-colors focus:border-[#ef5360] focus:ring-2 focus:ring-[#ef5360]/20 sm:text-sm"
          />
          {phoneDiffersFromAccount && (
            <label className="mt-1.5 flex cursor-pointer items-center gap-1.5 text-[11px] text-gray-500">
              <input
                type="checkbox"
                checked={savePhoneToAccount}
                onChange={(e) => onSavePhoneToAccountChange(e.target.checked)}
                className="accent-[#ef5360]"
              />
              {savedPhone
                ? "Update this phone number on my account"
                : "Save this phone number to my account"}
            </label>
          )}
        </div>
      </div>
    </section>
  );
}
