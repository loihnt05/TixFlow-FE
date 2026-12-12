"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Layers,
  LogOut,
  ShieldCheck,
  Ticket,
  User,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export interface HeaderUserSummary {
  name: string;
  email: string;
}

interface HeaderUserMenuProps {
  ready: boolean;
  user: HeaderUserSummary | null;
  isCustomer: boolean;
  isOrganizer: boolean;
  isAdmin: boolean;
  onLogout: () => void;
}

export function HeaderUserMenu({
  ready,
  user,
  isCustomer,
  isOrganizer,
  isAdmin,
  onLogout,
}: HeaderUserMenuProps) {
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!ready) {
    return (
      <div className="flex items-center gap-2" role="status" aria-label="Checking session">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="hidden h-8 w-20 rounded-full md:block" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="flex items-center gap-1.5 text-xs font-bold text-gray-700 hover:text-[#ef5360] transition-colors px-2 py-1.5"
        >
          <User size={16} />
          <span>Log in</span>
        </Link>
        <Link
          href="/register"
          className="btn-event-type !hidden md:!inline-flex !w-auto !h-8 !px-4 !my-0 !text-xs"
        >
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="relative" ref={userRef}>
      <button
        type="button"
        onClick={() => setUserDropdownOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full p-1 pl-2 hover:bg-gray-100 transition-colors"
        aria-expanded={userDropdownOpen}
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-[#FFEFF0] text-xs font-bold text-[#ef5360]">
          {user.name.slice(0, 1)}
        </span>
        <span className="hidden lg:inline text-xs font-bold text-gray-700 max-w-[100px] truncate">
          {user.name.split(" ")[0]}
        </span>
        <ChevronDown size={12} className="text-gray-400 hidden lg:block" />
      </button>

      {userDropdownOpen && (
        <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-gray-100 bg-white p-2 shadow-xl z-50 animate-in fade-in duration-150">
          <div className="px-3 py-2 border-b border-gray-100 mb-1">
            <div className="text-xs font-bold text-gray-800">{user.name}</div>
            <div className="text-[11px] text-gray-400 truncate">{user.email}</div>
          </div>
          <Link
            href="/account"
            onClick={() => setUserDropdownOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <User size={15} />
            <span>My Profile</span>
          </Link>
          {isCustomer && (
            <>
              <Link
                href="/account/tickets"
                onClick={() => setUserDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                <Ticket size={15} />
                <span>My Tickets</span>
              </Link>
              <Link
                href="/account/orders"
                onClick={() => setUserDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                <Layers size={15} />
                <span>My Orders</span>
              </Link>
            </>
          )}
          {isOrganizer && (
            <Link
              href="/organizer"
              onClick={() => setUserDropdownOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              <Layers size={15} />
              <span>Organizer Dashboard</span>
            </Link>
          )}
          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setUserDropdownOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              <ShieldCheck size={15} />
              <span>Admin Dashboard</span>
            </Link>
          )}
          <div className="my-1 border-t border-gray-100" />
          <button
            type="button"
            onClick={() => {
              onLogout();
              setUserDropdownOpen(false);
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <LogOut size={15} />
            <span>Log Out</span>
          </button>
        </div>
      )}
    </div>
  );
}
