"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Compass,
  FileText,
  Layers,
  LogOut,
  PlusCircle,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Ticket,
  User,
  X,
} from "lucide-react";
import type { HeaderUserSummary } from "@/components/layout/header-user-menu";
import { eventCategories } from "@/lib/mock/events";

interface HeaderMobileDrawerProps {
  open: boolean;
  onClose: () => void;
  user: HeaderUserSummary | null;
  isCustomer: boolean;
  isOrganizer: boolean;
  isAdmin: boolean;
  onLogout: () => void;
}

export function HeaderMobileDrawer({
  open,
  onClose,
  user,
  isCustomer,
  isOrganizer,
  isAdmin,
  onLogout,
}: HeaderMobileDrawerProps) {
  const router = useRouter();
  const [mobileSearch, setMobileSearch] = useState("");

  if (!open) {
    return null;
  }

  const handleMobileSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (mobileSearch.trim()) {
      router.push(`/events?q=${encodeURIComponent(mobileSearch.trim())}`);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer content */}
      <div className="fixed inset-y-0 right-0 w-[85%] max-w-sm bg-white shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-250">
        <div className="p-5">
          {/* Header inside drawer */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <Link href="/" onClick={onClose} className="brand-mark">
              <span className="brand-symbol">
                <Ticket size={16} />
              </span>
              <span className="text-lg">
                <span className="font-extrabold text-[#2B212B]">Tix</span>
                <span className="font-extrabold text-[#ef5360]">Flow</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-full text-gray-500 hover:bg-gray-100"
            >
              <X size={20} />
            </button>
          </div>

          {/* Mobile Search Input */}
          <form onSubmit={handleMobileSearch} className="mt-4">
            <div className="relative">
              <input
                type="text"
                value={mobileSearch}
                onChange={(e) => setMobileSearch(e.target.value)}
                placeholder="Search events, venues..."
                className="w-full h-10 pl-9 pr-4 text-xs rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#ef5360] focus:outline-none"
              />
              <Search size={15} className="absolute left-3 top-3 text-gray-400" />
            </div>
          </form>

          {/* Mobile Navigation Links */}
          <Link
            href="/assistant"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-700"
          >
            <Sparkles size={18} />
            Assistant
          </Link>
          <nav className="mt-5 space-y-1">
            <Link
              href="/events"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-700 hover:bg-[#FFEFF0] hover:text-[#ef5360]"
            >
              <Compass size={18} className="text-[#ef5360]" />
              <span>Discover Events</span>
            </Link>

            <Link
              href="/blog"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-700 hover:bg-[#FFEFF0] hover:text-[#ef5360]"
            >
              <FileText size={18} className="text-[#ef5360]" />
              <span>Blog &amp; News</span>
            </Link>

            <Link
              href="/events?filter=store"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-700 hover:bg-[#FFEFF0] hover:text-[#ef5360]"
            >
              <ShoppingBag size={18} className="text-[#ef5360]" />
              <span>TixStore</span>
            </Link>

            {isOrganizer && (
              <Link
                href="/organizer"
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-700 hover:bg-[#FFEFF0] hover:text-[#ef5360]"
              >
                <Layers size={18} className="text-[#ef5360]" />
                <span>For Organizers</span>
              </Link>
            )}
            {isAdmin && (
              <Link
                href="/admin"
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-700 hover:bg-[#FFEFF0] hover:text-[#ef5360]"
              >
                <ShieldCheck size={18} className="text-[#ef5360]" />
                <span>Admin Dashboard</span>
              </Link>
            )}

            <div className="pt-2 pb-1 border-t border-gray-100 my-2">
              <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                Featured Categories
              </div>
              {eventCategories.slice(0, 6).map((c) => (
                <Link
                  key={`${c.value}-${c.label}`}
                  href={`/events?category=${c.value}`}
                  onClick={onClose}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-600 hover:text-[#ef5360]"
                >
                  <span>{c.icon}</span>
                  <span>{c.label}</span>
                </Link>
              ))}
            </div>
          </nav>
        </div>

        {/* Bottom of drawer: Organizer CTA & Account */}
        <div className="p-5 border-t border-gray-100 bg-gray-50/60">
          {isOrganizer && (
            <Link
              href="/organizer/events/create"
              onClick={onClose}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#ef5360] text-white font-bold text-xs shadow-md mb-3 hover:bg-[#ec3746]"
            >
              <PlusCircle size={15} />
              <span>Create an Event</span>
            </Link>
          )}

          {user ? (
            <div className="space-y-1">
              <Link
                href="/account"
                onClick={onClose}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-gray-700 hover:bg-white"
              >
                <User size={15} />
                <span>My Account</span>
              </Link>
              {isCustomer && (
                <>
                  <Link
                    href="/account/tickets"
                    onClick={onClose}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-gray-700 hover:bg-white"
                  >
                    <Ticket size={15} />
                    <span>My Tickets</span>
                  </Link>
                  <Link
                    href="/account/orders"
                    onClick={onClose}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-gray-700 hover:bg-white"
                  >
                    <Layers size={15} />
                    <span>My Orders</span>
                  </Link>
                </>
              )}
              {isOrganizer && (
                <Link
                  href="/organizer"
                  onClick={onClose}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-gray-700 hover:bg-white"
                >
                  <Layers size={15} />
                  <span>Organizer Dashboard</span>
                </Link>
              )}
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={onClose}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-gray-700 hover:bg-white"
                >
                  <ShieldCheck size={15} />
                  <span>Admin Dashboard</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 text-left"
              >
                <LogOut size={15} />
                <span>Log Out</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/login"
                onClick={onClose}
                className="flex items-center justify-center py-2 rounded-lg border border-gray-300 bg-white text-xs font-bold text-gray-700"
              >
                Log In
              </Link>
              <Link
                href="/register"
                onClick={onClose}
                className="flex items-center justify-center py-2 rounded-lg bg-[#ef5360] text-xs font-bold text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
