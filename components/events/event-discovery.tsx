"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import {
  zipeventSidebarCategories,
  eventCategories,
  type Event,
} from "@/lib/mock/events";
import { dateInVietnamIso } from "@/lib/catalog";
import {
  addDaysVietnamIso,
  EventDiscoveryFilterCards,
  EventDiscoveryMobileDrawer,
  type OpenFilterSections,
} from "./event-discovery-filters";
import { EventDiscoveryResults } from "./event-discovery-results";

const PAGE_SIZE = 12; // 3 rows × 4 columns matching zipeventapp.com/event/allevent

export function EventDiscovery({
  events,
  initialQuery = "",
  initialCategory = "",
}: {
  events: Event[];
  initialQuery?: string;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [dateRange, setDateRange] = useState<string>("all");
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedVenueTypes, setSelectedVenueTypes] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    if (!initialCategory) return [];
    const matched = zipeventSidebarCategories.find(
      (c) =>
        c.label.toLowerCase() === initialCategory.toLowerCase() ||
        c.mappedCategories[0] === initialCategory.toLowerCase(),
    );
    return matched ? [matched.label] : [];
  });
  const [legacyCategoryParam, setLegacyCategoryParam] = useState<string>(() => {
    if (!initialCategory) return "";
    const isKnownSlug = eventCategories.some((c) => c.value === initialCategory.toLowerCase());
    return isKnownSlug ? initialCategory.toLowerCase() : "";
  });

  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Collapsible sidebar card states (all open by default like Zipevent)
  const [openSections, setOpenSections] = useState<OpenFilterSections>({
    date: true,
    country: true,
    venue: true,
    category: true,
  });

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const toggleSection = (key: keyof OpenFilterSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
    setLegacyCategoryParam("");
    setPage(1);
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (query.trim()) count++;
    if (dateRange !== "all") count++;
    count += selectedCountries.length;
    count += selectedVenueTypes.length;
    count += selectedCategories.length;
    if (legacyCategoryParam && selectedCategories.length === 0) count++;
    return count;
  }, [
    query,
    dateRange,
    selectedCountries,
    selectedVenueTypes,
    selectedCategories,
    legacyCategoryParam,
  ]);

  const clearAllFilters = () => {
    setQuery("");
    setDateRange("all");
    setSelectedCountries([]);
    setSelectedVenueTypes([]);
    setSelectedCategories([]);
    setLegacyCategoryParam("");
    setPage(1);
  };

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    const todayIso = dateInVietnamIso(new Date());
    const tomorrowIso = addDaysVietnamIso(todayIso, 1);
    const weekEndIso = addDaysVietnamIso(todayIso, 7);
    const monthEndIso = addDaysVietnamIso(todayIso, 31);

    return events.filter((event) => {
      if (
        q &&
        !`${event.title} ${event.shortDescription} ${event.venue.name} ${event.venue.city} ${event.venue.country} ${event.organizer.name}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }

      // Country filter
      if (selectedCountries.length > 0) {
        const countryNorm =
          event.venue.country.toUpperCase() === "VN"
            ? "Vietnam"
            : event.venue.country.toUpperCase() === "TH"
              ? "Thailand"
              : event.venue.country;
        if (!selectedCountries.some((c) => c.toLowerCase() === countryNorm.toLowerCase())) {
          return false;
        }
      }

      // Venue Type filter
      if (selectedVenueTypes.length > 0) {
        const vType = event.venueType ?? (event.venue.isOnline ? "Online" : "Offline");
        if (!selectedVenueTypes.includes(vType)) {
          return false;
        }
      }

      // Category filter
      if (selectedCategories.length > 0) {
        const matchesZipLabel =
          event.zipeventCategory && selectedCategories.includes(event.zipeventCategory);
        const matchesMapped = selectedCategories.some((label) => {
          const def = zipeventSidebarCategories.find((item) => item.label === label);
          return def ? def.mappedCategories.includes(event.category) : false;
        });
        if (!matchesZipLabel && !matchesMapped) {
          return false;
        }
      } else if (legacyCategoryParam) {
        if (event.category !== legacyCategoryParam) return false;
      }

      // Date Range filter aligned with Asia/Ho_Chi_Minh (GMT+7) calendar dates (APP-28)
      if (dateRange !== "all") {
        const eventStartIso = dateInVietnamIso(event.startDate);
        const eventEndIso = dateInVietnamIso(event.endDate || event.startDate);

        if (dateRange === "today" && !(eventStartIso <= todayIso && eventEndIso >= todayIso)) {
          return false;
        }
        if (
          dateRange === "tomorrow" &&
          !(eventStartIso <= tomorrowIso && eventEndIso >= tomorrowIso)
        ) {
          return false;
        }
        if (
          dateRange === "this_week" &&
          !(eventStartIso <= weekEndIso && eventEndIso >= todayIso)
        ) {
          return false;
        }
        if (
          dateRange === "this_month" &&
          !(eventStartIso <= monthEndIso && eventEndIso >= todayIso)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [
    events,
    query,
    selectedCountries,
    selectedVenueTypes,
    selectedCategories,
    legacyCategoryParam,
    dateRange,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedEvents = filteredEvents.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const filterCardProps = {
    query,
    onQueryChange: (value: string) => {
      setQuery(value);
      setPage(1);
    },
    dateRange,
    onDateRangeChange: (value: string) => {
      setDateRange(value);
      setPage(1);
    },
    selectedCountries,
    onToggleCountry: (country: string) =>
      toggleItem(selectedCountries, country, setSelectedCountries),
    selectedVenueTypes,
    onToggleVenueType: (venueType: string) =>
      toggleItem(selectedVenueTypes, venueType, setSelectedVenueTypes),
    selectedCategories,
    onToggleCategory: (category: string) =>
      toggleItem(selectedCategories, category, setSelectedCategories),
    openSections,
    onToggleSection: toggleSection,
  };

  return (
    <div className="ambient-page min-h-screen pb-20 pt-6 sm:pt-8">
      <div className="container">
        {/* Zipevent 2-Column All Events Layout */}
        <div className="grid items-start gap-6 lg:grid-cols-[276px_1fr] xl:gap-7">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block">
            <EventDiscoveryFilterCards {...filterCardProps} />
          </aside>

          {/* Right Main Content Column */}
          <div>
            {/* Heading Row aligned cleanly with top of sidebar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h1 className="text-[22px] sm:text-[25px] font-semibold tracking-tight text-[#333333]">
                  All Events
                </h1>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FFEFF0] px-3 py-1 text-xs font-medium text-[#ef5360] transition-colors hover:bg-[#ffd8dc]"
                  >
                    <RotateCcw size={12} />
                    <span>Clear filters ({activeFilterCount})</span>
                  </button>
                )}
              </div>

              {/* Mobile Filter Trigger Button */}
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-[#2B212B] shadow-sm transition-colors hover:border-[#ef5360] hover:text-[#ef5360] lg:hidden"
              >
                <SlidersHorizontal size={15} className="text-[#ef5360]" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="grid h-4 min-w-4 place-items-center rounded-full bg-[#ef5360] px-1 text-[10px] font-medium text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            <EventDiscoveryResults
              pagedEvents={pagedEvents}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
              onClearAllFilters={clearAllFilters}
            />
          </div>
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      <EventDiscoveryMobileDrawer
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        onReset={clearAllFilters}
        totalCount={filteredEvents.length}
        {...filterCardProps}
      />
    </div>
  );
}
