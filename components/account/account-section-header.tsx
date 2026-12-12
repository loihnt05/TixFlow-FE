"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useAccount } from "@/components/account/account-context";
import { Skeleton } from "@/components/ui/skeleton";

export function SectionHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-lg font-bold text-[#2B212B] sm:text-xl">{title}</h2>
        <p className="mt-0.5 text-xs text-[#8E8E8E]">{description}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CustomerSectionGuard({ children }: { children: React.ReactNode }) {
  const { isCustomer, profileLoading } = useAccount();

  if (profileLoading && !isCustomer) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  if (!isCustomer) {
    return (
      <div role="alert" className="py-10 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#FFEFF0] text-[#ef5360]">
          <ShieldAlert size={22} />
        </span>
        <h2 className="mt-4 text-base font-bold text-[#2B212B]">Access denied</h2>
        <p className="mt-1 text-xs text-gray-500">
          Your account role does not include customer tickets or order history.
        </p>
        <Link
          href="/account"
          scroll={false}
          className="mt-5 inline-flex items-center rounded-full border border-gray-200 px-5 py-2 text-xs font-bold text-gray-700 hover:border-[#ef5360] hover:text-[#ef5360]"
        >
          Back to profile
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
