"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Compass,
  ExternalLink,
  HeartOff,
  RefreshCw,
} from "lucide-react";
import {
  useAccount,
  type AccountPreferences,
} from "@/components/account/account-context";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerSectionGuard, SectionHeader } from "./account-section-header";

export { CustomerSectionGuard };
export { AccountTicketsSection } from "./account-tickets-section";
export { AccountOrdersSection } from "./account-orders-section";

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
            <label className="block text-xs font-semibold text-gray-700">
              Display Name
            </label>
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
            <label className="block text-xs font-semibold text-gray-700">
              Email Address
            </label>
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
              <label className="block text-xs font-semibold text-gray-700">
                Account Role
              </label>
              <input
                value={profileRole || "—"}
                readOnly
                className="mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-xs font-semibold text-gray-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700">
                DB Status
              </label>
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
          Your name, email, and credentials are managed by <strong>Keycloak Single Sign-On</strong> and
          automatically synchronized to TixFlow&apos;s PostgreSQL <code className="rounded bg-white px-1 py-0.5 text-[11px]">users</code> table whenever you sign in or sync.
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

export function AccountFavoritesSection() {
  const { favoriteEvents, eventsLoading, removeFavorite } = useAccount();

  return (
    <div>
      <SectionHeader
        title="Saved Events"
        description="Events you bookmarked on this browser for quick access"
      />

      <div className="mt-6">
        {eventsLoading && favoriteEvents.length === 0 ? (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
            {Array.from({ length: 3 }, (_, idx) => (
              <Skeleton key={idx} className="aspect-[4/3] w-full rounded-xl" />
            ))}
          </div>
        ) : favoriteEvents.length > 0 ? (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
            {favoriteEvents.map((event) => (
              <div
                key={event.id}
                className="group relative overflow-hidden rounded-xl border border-gray-100 bg-white shadow-2xs transition-all hover:border-[#ef5360]/30 hover:shadow-xs"
              >
                <Link href={`/events/${event.slug}`} className="block">
                  <div className="aspect-[16/9] w-full overflow-hidden bg-gray-100">
                    <img
                      src={event.coverImage}
                      alt={event.title}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-[#ef5360]">
                      {event.category}
                    </span>
                    <h3 className="mt-0.5 line-clamp-2 text-xs font-bold text-[#2B212B] group-hover:text-[#ef5360]">
                      {event.title}
                    </h3>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => removeFavorite(event.slug)}
                  aria-label={`Remove ${event.title} from saved events`}
                  title="Remove from saved events"
                  className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-gray-600 shadow-xs backdrop-blur-2xs transition-colors hover:bg-rose-50 hover:text-[#ef5360]"
                >
                  <HeartOff size={13} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-200 px-6 py-12 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#FFEFF0] text-[#ef5360]">
              <HeartOff size={20} />
            </span>
            <p className="mt-3 text-sm font-bold text-[#2B212B]">No saved events yet</p>
            <p className="mx-auto mt-1 max-w-md text-xs text-gray-500">
              Click the heart icon on any event card or event detail page to bookmark it for later.
            </p>
            <Link
              href="/events"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#ef5360] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#ec3746]"
            >
              <Compass size={14} />
              <span>Explore Events</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

const preferenceItems: Array<{
  key: keyof AccountPreferences;
  title: string;
  desc: string;
}> = [
  {
    key: "eventAlerts",
    title: "Event Alerts",
    desc: "Receive reminders and schedule updates before your registered events.",
  },
  {
    key: "personalizedRecommendations",
    title: "Personalized Recommendations",
    desc: "Get curated event picks and concerts matching your interests.",
  },
  {
    key: "newsletterOffers",
    title: "Newsletter & Special Offers",
    desc: "Stay informed with Early Bird discounts and exclusive promotions.",
  },
];

export function AccountSettingsSection() {
  const { preferences, preferencesSaved, updatePreference } = useAccount();

  return (
    <div>
      <SectionHeader
        title="Settings"
        description="Manage notification preferences stored for your account on this device"
        action={
          preferencesSaved ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
              <CheckCircle2 size={14} />
              <span>Saved</span>
            </span>
          ) : undefined
        }
      />

      <div className="mt-4 max-w-xl divide-y divide-gray-100">
        {preferenceItems.map((item) => (
          <label
            key={item.key}
            className="flex cursor-pointer items-center justify-between gap-4 py-4"
          >
            <div>
              <span className="block text-xs font-bold text-[#2B212B]">{item.title}</span>
              <span className="mt-0.5 block text-[11px] text-gray-500">{item.desc}</span>
            </div>
            <input
              type="checkbox"
              checked={preferences[item.key]}
              onChange={(event) => updatePreference(item.key, event.target.checked)}
              className="h-4 w-4 rounded accent-[#ef5360]"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
