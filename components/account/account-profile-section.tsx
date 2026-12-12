"use client";

import { CheckCircle2, ExternalLink, RefreshCw } from "lucide-react";
import { useAccount } from "@/components/account/account-context";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "./account-section-header";

export function AccountProfileSection() {
  const {
    name,
    email,
    localUserId,
    oidcSubject,
    profileRole,
    accountStatus,
    profileLoading,
    profileError,
    syncingProfile,
    syncSuccess,
    keycloakAccountUrl,
    syncProfile,
  } = useAccount();

  return (
    <div>
      <SectionHeader
        title="Profile"
        description="Synchronized account details between Keycloak SSO and the TixFlow PostgreSQL database"
        action={
          <button
            type="button"
            onClick={() => void syncProfile()}
            disabled={syncingProfile}
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:border-[#ef5360] hover:text-[#ef5360] disabled:opacity-60"
          >
            <RefreshCw size={13} className={syncingProfile ? "animate-spin" : ""} />
            <span>{syncingProfile ? "Syncing…" : "Sync Profile"}</span>
          </button>
        }
      />

      {profileError && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700"
        >
          <span>{profileError}</span>
          <button
            type="button"
            onClick={() => void syncProfile()}
            className="font-bold underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="mt-6 max-w-2xl space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-700">Display Name</label>
            {profileLoading && !name ? (
              <Skeleton className="mt-1.5 h-11 w-full rounded-xl" />
            ) : (
              <input
                value={name}
                readOnly
                className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-xs font-medium text-[#2B212B]"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">Email Address</label>
            {profileLoading && !email ? (
              <Skeleton className="mt-1.5 h-11 w-full rounded-xl" />
            ) : (
              <input
                value={email}
                readOnly
                className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-xs text-gray-600"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700">Account Role</label>
              <input
                value={profileRole || "—"}
                readOnly
                className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-xs font-semibold text-gray-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700">DB Status</label>
              <input
                value={accountStatus}
                readOnly
                className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-xs font-semibold text-emerald-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Internal User ID (PostgreSQL)
            </label>
            {profileLoading && !localUserId ? (
              <Skeleton className="mt-1.5 h-11 w-full rounded-xl" />
            ) : (
              <input
                value={localUserId || "—"}
                readOnly
                className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 font-mono text-[11px] text-gray-500"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Identity Subject (Keycloak OIDC)
            </label>
            {profileLoading && !oidcSubject ? (
              <Skeleton className="mt-1.5 h-11 w-full rounded-xl" />
            ) : (
              <input
                value={oidcSubject || "—"}
                readOnly
                className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 font-mono text-[11px] text-gray-500"
              />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 text-xs text-gray-600">
          Your name, email, and credentials are managed by <strong>Keycloak Single Sign-On</strong>{" "}
          and automatically synchronized to TixFlow&apos;s PostgreSQL{" "}
          <code className="rounded bg-white px-1 py-0.5 text-[11px]">users</code> table whenever you
          sign in or sync.
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          {keycloakAccountUrl && (
            <a
              href={keycloakAccountUrl}
              className="inline-flex items-center gap-2 rounded-full bg-[#ef5360] px-6 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#ec3746] active:scale-95"
            >
              <span>Edit Identity in Keycloak</span>
              <ExternalLink size={14} />
            </a>
          )}
          {syncSuccess && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
              <CheckCircle2 size={14} />
              <span>Synchronized with database</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
