import Link from "next/link";
import {
  BrandRibbonEmblem,
  GlossyHereButton,
  OrganizerPillarsGrid,
  ResaleMarketplaceIllustration,
} from "./zipevent-banner-artwork";

/**
 * Zipevent-inspired pastel wide promotional banners:
 * 1. Official Ticket Resale Marketplace (#market-place) — placed directly below Register & Tickets / Explore Events
 * 2. All-In-One Event Marketing & Management Solutions (.banner.all-in-one) — 4-arch illustrated pastel banner below Categories
 */

export function ResaleMarketplaceSection() {
  return (
    <section id="market-place" className="container py-6 sm:py-9">
      <h3 className="mb-4 sm:mb-6 text-center text-lg sm:text-xl md:text-[23px] font-bold uppercase tracking-tight text-[#2B212B]">
        Official Ticket Resale Marketplace
      </h3>

      <Link
        href="/events"
        className="group relative block w-full overflow-hidden rounded-xl border border-[#f2d6cf]/80 bg-gradient-to-r from-[#f8dbd3] via-[#fdf3f0] to-white px-5 py-6 sm:px-9 sm:py-7 shadow-[0_4px_18px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(239,83,96,0.14)]"
      >
        {/* Subtle decorative ticket & plus watermarks on left pastel backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 20%, rgba(239,83,96,0.14) 0, transparent 36%), radial-gradient(circle at 85% 50%, rgba(168,85,247,0.08) 0, transparent 40%)",
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-6 top-3 text-sm font-bold text-[#ef5360]/20 select-none"
        >
          +
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/3 bottom-3 text-base font-bold text-[#ef5360]/20 select-none"
        >
          +
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-10 bottom-2 text-xs font-bold text-[#f8a846]/25 select-none"
        >
          ✦
        </span>

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          {/* Left Copy & Glossy HERE CTA */}
          <div className="flex items-start sm:items-center gap-4 sm:gap-5">
            <BrandRibbonEmblem />

            <div>
              <h4 className="text-xl sm:text-2xl md:text-[28px] font-extrabold tracking-tight text-[#ef5360] leading-tight">
                P2P TICKET MARKETPLACE
              </h4>
              <p className="mt-1 text-xs sm:text-sm md:text-[15px] font-semibold uppercase tracking-wide text-[#2B212B]">
                OFFICIAL TICKET RESELL MARKETPLACE
              </p>
              <div className="mt-3.5">
                <GlossyHereButton label="HERE" />
              </div>
            </div>
          </div>

          {/* Right 3D-style Vector Storefront & Star Tickets Illustration matching Zipevent */}
          <ResaleMarketplaceIllustration />
        </div>
      </Link>
    </section>
  );
}

export function ForOrganizerBannerSection() {
  return (
    <section className="container pt-2 pb-10 sm:pb-14">
      <Link
        href="/blog?tab=organizer"
        className="group relative block w-full overflow-hidden rounded-xl border border-[#f2d6cf]/80 bg-gradient-to-r from-[#f8dbd3] via-[#fdf3f0] to-white px-5 py-6 sm:px-9 sm:py-7 shadow-[0_4px_18px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(239,83,96,0.14)]"
      >
        <div className="relative z-10 flex flex-col justify-between gap-7 xl:flex-row xl:items-center">
          {/* Left Copy & HERE CTA */}
          <div className="flex items-start sm:items-center gap-4 sm:gap-5">
            <BrandRibbonEmblem />

            <div>
              <h3 className="text-xl sm:text-2xl md:text-[28px] font-extrabold tracking-tight text-[#ef5360] leading-tight">
                FOR ORGANIZER
              </h3>
              <p className="mt-1 text-xs sm:text-sm md:text-[14.5px] font-semibold uppercase tracking-wide text-[#2B212B]">
                ALL-IN-ONE EVENT MARKETING &amp; MANAGEMENT SOLUTIONS
              </p>
              <div className="mt-3.5">
                <GlossyHereButton label="HERE" />
              </div>
            </div>
          </div>

          {/* Right 4 Arch-Shaped Pastel Illustrated Pillars matching Zipevent */}
          <OrganizerPillarsGrid />
        </div>
      </Link>
    </section>
  );
}
