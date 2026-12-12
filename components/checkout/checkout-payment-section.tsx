"use client";

import {
  Building2,
  CheckCircle2,
  CreditCard,
  LockKeyhole,
  Wallet,
} from "lucide-react";

export type PaymentMethod = "card" | "bank" | "wallet";
export type MockPaymentOutcome = "Succeeded" | "Failed" | "Timeout";

interface CheckoutPaymentSectionProps {
  showPaymentMethods: boolean;
  payment: PaymentMethod;
  onPaymentChange: (value: PaymentMethod) => void;
  mockOutcome: MockPaymentOutcome;
  onMockOutcomeChange: (value: MockPaymentOutcome) => void;
}

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  name: string;
  desc: string;
  icon: typeof CreditCard;
}> = [
  {
    id: "card",
    name: "Credit / Debit Card",
    desc: "Visa, Mastercard, JCB (No extra processing fees)",
    icon: CreditCard,
  },
  {
    id: "bank",
    name: "Bank Transfer / PromptPay / QR Code",
    desc: "Scan QR code with any major banking app",
    icon: Building2,
  },
  {
    id: "wallet",
    name: "e-Wallet (MoMo, ZaloPay, TrueMoney, WeChat Pay, Alipay)",
    desc: "Pay conveniently via your mobile wallet",
    icon: Wallet,
  },
];

export function CheckoutPaymentSection({
  showPaymentMethods,
  payment,
  onPaymentChange,
  mockOutcome,
  onMockOutcomeChange,
}: CheckoutPaymentSectionProps) {
  if (!showPaymentMethods) {
    return (
      <section className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5 text-xs text-emerald-800">
        <div className="flex items-center gap-2 font-bold">
          <CheckCircle2 size={16} className="text-emerald-600" />
          <span>Free Event Registration — No Payment Required</span>
        </div>
        <p className="mt-1 text-emerald-700/90">
          Click Confirm Registration to receive your instant QR entry badge.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ef5360] text-xs font-bold text-white">
          2
        </span>
        <h2 className="text-base font-bold text-[#2B212B]">
          Select Payment Method
        </h2>
      </div>

      <div className="space-y-3">
        {PAYMENT_OPTIONS.map((pm) => {
          const Icon = pm.icon;
          const isSelected = payment === pm.id;
          return (
            <label
              key={pm.id}
              className={`flex cursor-pointer items-center gap-3.5 rounded-xl border p-4 transition-all ${
                isSelected
                  ? "border-[#ef5360] bg-[#FFEFF0]/40 ring-1 ring-[#ef5360]/30"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="payment"
                value={pm.id}
                checked={isSelected}
                onChange={() => onPaymentChange(pm.id)}
                className="accent-[#ef5360]"
              />
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
                <Icon size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-[#2B212B] sm:text-sm">
                  {pm.name}
                </span>
                <span className="mt-0.5 block text-[11px] text-gray-500">
                  {pm.desc}
                </span>
              </div>
              {isSelected && (
                <CheckCircle2
                  size={18}
                  className="shrink-0 fill-[#ef5360] text-white"
                />
              )}
            </label>
          );
        })}
      </div>

      <label className="mt-4 block text-xs font-semibold text-gray-700">
        Payment Simulation (Sandbox)
        <select
          value={mockOutcome}
          onChange={(event) =>
            onMockOutcomeChange(event.target.value as MockPaymentOutcome)
          }
          className="mt-1.5 block w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs"
        >
          <option value="Succeeded">Payment Succeeded</option>
          <option value="Failed">Payment Declined</option>
          <option value="Timeout">Timeout, can retry</option>
        </select>
      </label>

      <div className="mt-4 flex items-center gap-2 rounded-xl bg-gray-50 p-3 text-[11px] text-gray-500">
        <LockKeyhole size={14} className="shrink-0 text-gray-400" />
        <span>
          Mock Sandbox — no actual charges are incurred. Digital tickets will be
          issued in your account upon order completion.
        </span>
      </div>
    </section>
  );
}
