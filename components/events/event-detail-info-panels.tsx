"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Globe, MapPin, Video } from "lucide-react";
import type { Event, resolveTicketingMode } from "@/lib/mock/events";
import { formatTicketMoney } from "./ticketing/format-utils";

interface EventDetailInfoPanelsProps {
  event: Event;
  mode: ReturnType<typeof resolveTicketingMode>;
  coverSrc: string;
  onCoverError: () => void;
}

export function EventDetailInfoPanels({
  event,
  mode,
  coverSrc,
  onCoverError,
}: EventDetailInfoPanelsProps) {
  const [hiddenBanners, setHiddenBanners] = useState<Record<string, boolean>>({});
  const [detailsExpanded, setDetailsExpanded] = useState(false);

  useEffect(() => {
    setHiddenBanners({});
  }, [event.thumbnailImage, event.coverImage, event.id]);

  const mapEmbedUrl =
    !event.venue.isOnline && event.venue.latitude && event.venue.longitude
      ? `https://www.openstreetmap.org/export/embed.html?bbox=${
          event.venue.longitude - 0.012
        }%2C${event.venue.latitude - 0.008}%2C${event.venue.longitude + 0.012}%2C${
          event.venue.latitude + 0.008
        }&layer=mapnik&marker=${event.venue.latitude}%2C${event.venue.longitude}`
      : null;

  const visibleInfoBanners = (event.infoBanners ?? []).filter(
    (url) => !hiddenBanners[url],
  );

  return (
    <>
      {/* Event Information Panel (#panel-event-info) */}
      <section
        id="panel-event-info"
        className="scroll-mt-32 rounded-xl border border-gray-200/80 bg-white p-6 shadow-xs sm:p-8"
      >
        <h2 className="text-center text-xl font-bold text-[#2B212B] sm:text-[22px]">
          Event Information
        </h2>

        {event.showcaseBadge && (
          <div className="mt-5 text-center">
            <span className="inline-flex items-center justify-center rounded-full bg-[var(--ev-primary)] px-8 py-2.5 text-base font-extrabold tracking-wide text-[var(--ev-btn-text)] shadow-xs sm:text-lg">
              {event.showcaseBadge}
            </span>
          </div>
        )}

        <hr className="my-5 border-gray-100" />

        {/* Primary Cover / Infographics Stack */}
        {visibleInfoBanners.length > 0 ? (
          <div className="mx-auto max-w-3xl space-y-4">
            {visibleInfoBanners.map((bannerUrl, idx) => (
              <div
                key={`${bannerUrl}-${idx}`}
                className="overflow-hidden rounded-lg border border-gray-100 bg-gray-50"
              >
                <img
                  src={bannerUrl}
                  alt={`${event.title} visual ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={() =>
                    setHiddenBanners((prev) => ({ ...prev, [bannerUrl]: true }))
                  }
                  className="w-full object-contain"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
            <img
              src={coverSrc}
              alt={event.title}
              referrerPolicy="no-referrer"
              onError={onCoverError}
              className="max-h-[480px] w-full object-cover"
            />
          </div>
        )}

        {/* Rich Event Copy */}
        <div
          className={`mt-6 text-xs leading-relaxed text-gray-700 sm:text-[14px] ${
            !detailsExpanded && event.description.length > 480 ? "line-clamp-6" : ""
          }`}
        >
          <p className="whitespace-pre-line">{event.description}</p>
        </div>

        {event.description.length > 480 && (
          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => setDetailsExpanded((v) => !v)}
              className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--ev-primary)] px-6 text-xs font-bold text-[var(--ev-primary)] transition-colors hover:bg-[var(--ev-soft)]"
            >
              {detailsExpanded ? "Show Less" : "View More Details"}
            </button>
          </div>
        )}
      </section>

      {/* Details, Prices and Exhibit Zones (#panel-zone-detail) */}
      {(event.zoneMapImage || (event.zones && event.zones.length > 0)) && (
        <section
          id="panel-zone-detail"
          className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-xs sm:p-8"
        >
          <h2 className="text-center text-xl font-bold text-[#2B212B] sm:text-[22px]">
            Details, Prices and Exhibit Zones
          </h2>
          <hr className="my-5 border-gray-100" />

          {event.zoneMapImage && (
            <div className="mx-auto max-w-2xl overflow-hidden rounded-lg border border-gray-100">
              <img
                src={event.zoneMapImage}
                alt={`${event.title} Zone & Price Chart`}
                referrerPolicy="no-referrer"
                className="w-full object-contain"
              />
            </div>
          )}

          {/* Clean Zone Tier Summary Table */}
          {event.zones && event.zones.length > 0 && (
            <div className="mt-5 overflow-hidden rounded-xl border border-gray-200">
              <table className="w-full text-left text-xs sm:text-[13px]">
                <thead className="bg-gray-50 font-bold text-[#2B212B]">
                  <tr>
                    <th className="px-4 py-3">Zone Tier</th>
                    <th className="px-4 py-3">Included Privileges</th>
                    <th className="px-4 py-3 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {Array.from(
                    new Map(event.zones.map((z) => [z.tierLabel, z])).values(),
                  ).map((tier) => (
                    <tr key={tier.tierLabel}>
                      <td className="px-4 py-3 font-bold text-[#2B212B]">
                        <span className="inline-flex items-center gap-2">
                          <i
                            style={{ backgroundColor: tier.color }}
                            className="h-3 w-3 rounded-full"
                          />
                          {tier.tierLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {(tier.benefits ?? []).join(" · ") || "Reserved seating"}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-[var(--ev-primary)]">
                        {formatTicketMoney(tier.price, tier.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Restriction & Event Admission Policy (#panel-org-policy) */}
      {event.admissionPolicy && (
        <section
          id="panel-org-policy"
          className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-xs sm:p-8"
        >
          <h2 className="text-center text-xl font-bold text-[#2B212B] sm:text-[22px]">
            Restriction &amp; Event Admission Policy
          </h2>
          <hr className="my-5 border-gray-100" />

          <ul className="list-disc space-y-2 pl-5 text-xs leading-relaxed text-gray-700 sm:text-[13.5px]">
            {event.admissionPolicy.bullets.map((rule, idx) => (
              <li key={idx}>{rule}</li>
            ))}
          </ul>

          <div className="mt-5 text-right text-[11.5px] text-gray-400">
            Latest Update : {event.admissionPolicy.updatedAt}
          </div>
        </section>
      )}

      {/* Location Details (#panel-event-venue) */}
      {mode !== "showcase" && (
        <section
          id="panel-event-venue"
          className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-xs sm:p-8"
        >
          <h2 className="text-center text-xl font-bold text-[#2B212B] sm:text-[22px]">
            Location Details
          </h2>
          <hr className="my-5 border-gray-100" />

          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            {/* Left: Embedded Map or Online Stream Box */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
              {mapEmbedUrl ? (
                <iframe
                  title={`Map for ${event.venue.name}`}
                  src={mapEmbedUrl}
                  className="h-56 w-full border-0"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-52 flex-col items-center justify-center p-6 text-center">
                  {event.venue.isOnline ? (
                    <>
                      <Video size={32} className="text-[var(--ev-primary)]" />
                      <span className="mt-2 text-sm font-bold text-[#2B212B]">
                        Digital Stream &amp; Rerun Access
                      </span>
                      <span className="mt-1 text-xs text-gray-500">
                        Viewing link will be sent directly to registered attendees
                      </span>
                    </>
                  ) : (
                    <>
                      <MapPin size={32} className="text-[var(--ev-primary)]" />
                      <span className="mt-2 text-sm font-bold text-[#2B212B]">
                        {event.venue.name}
                      </span>
                      <span className="mt-1 text-xs text-gray-500">
                        {event.venue.city}, {event.venue.country}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Right: Venue Name, Address & View Map Pill */}
            <div>
              <h3 className="text-base font-bold text-[#2B212B] sm:text-lg">
                {event.venue.isOnline ? "Online Event" : event.venue.name}
              </h3>

              <div className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-[var(--ev-primary)]">
                <MapPin size={14} />
                <span>Location</span>
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-gray-600 sm:text-[13.5px]">
                {[event.venue.address, event.venue.city, event.venue.country]
                  .filter(Boolean)
                  .join(", ")}
              </p>

              {!event.venue.isOnline && (
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(
                    `${event.venue.name} ${event.venue.address} ${event.venue.city}`,
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-5 text-xs font-bold text-[#2B212B] transition-colors hover:border-[var(--ev-primary)] hover:text-[var(--ev-primary)]"
                >
                  <MapPin size={14} className="text-[#EA4335]" />
                  <span>View Map</span>
                  <ExternalLink size={12} className="text-gray-400" />
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Organizer Contact Panel (#group-about) */}
      <section
        id="group-about"
        className="rounded-xl border border-gray-200/80 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="text-center">
          <h2 className="text-lg font-bold text-[#2B212B] sm:text-xl">
            Want to know more about this event?
          </h2>
          <p className="mt-1 text-xs text-gray-500 sm:text-[13.5px]">
            Please contact the organizer for more information.
          </p>
        </div>
        <hr className="my-5 border-gray-100" />

        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
            <img
              src={
                event.organizer.avatar ||
                "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=240&h=240&fit=crop"
              }
              alt={event.organizer.name}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5">
              <h3 className="text-base font-extrabold text-[#2B212B] sm:text-lg">
                {event.organizer.name}
              </h3>
              {event.organizer.verified && (
                <CheckCircle2
                  size={17}
                  className="fill-[var(--ev-primary)] text-white"
                />
              )}
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-gray-600 sm:text-[13.5px]">
              {event.organizer.description}
            </p>

            {/* Social / Contact Links */}
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-gray-600 sm:justify-start">
              {event.organizer.website && (
                <a
                  href={event.organizer.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 hover:text-[var(--ev-primary)]"
                >
                  <Globe size={13} className="text-[var(--ev-primary)]" />
                  <span>{event.organizer.website.replace(/^https?:\/\//, "")}</span>
                </a>
              )}
              {event.organizer.socialLinks.facebook && (
                <a
                  href={event.organizer.socialLinks.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 hover:text-[var(--ev-primary)]"
                >
                  <span>Facebook</span>
                  <ExternalLink size={11} />
                </a>
              )}
              {event.organizer.socialLinks.twitter && (
                <a
                  href={event.organizer.socialLinks.twitter}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 hover:text-[var(--ev-primary)]"
                >
                  <span>
                    {event.organizer.socialLinks.twitter.replace(/^https?:\/\//, "")}
                  </span>
                </a>
              )}
              {event.organizer.socialLinks.instagram && (
                <a
                  href={event.organizer.socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 hover:text-[var(--ev-primary)]"
                >
                  <span>
                    {event.organizer.socialLinks.instagram.replace(/^https?:\/\//, "")}
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
