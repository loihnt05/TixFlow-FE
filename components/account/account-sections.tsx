"use client";

import Link from "next/link";
import { CheckCircle2, Compass, HeartOff } from "lucide-react";
import {
  useAccount,
  type AccountPreferences,
} from "@/components/account/account-context";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerSectionGuard, SectionHeader } from "./account-section-header";

export { CustomerSectionGuard };
export { AccountProfileSection } from "./account-profile-section";
export { AccountTicketsSection } from "./account-tickets-section";
export { AccountOrdersSection } from "./account-orders-section";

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
