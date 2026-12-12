"use client";

import { Check, ChevronDown, ChevronUp, Search, X } from "lucide-react";
import { zipeventSidebarCategories } from "@/lib/mock/events";

export function addDaysVietnamIso(isoDate: string, days: number): string {
  const base = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(base.getTime())) return isoDate;
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

const dateOptions = [
  { label: "Show all", value: "all" },
  { label: "Today", value: "today" },
  { label: "Tomorrow", value: "tomorrow" },
  { label: "This Week", value: "this_week" },
  { label: "This Month", value: "this_month" },
] as const;

const countryOptions = ["Thailand", "Vietnam"] as const;
const venueTypeOptions = ["Offline", "Online", "Hybrid"] as const;

export interface OpenFilterSections {
  date: boolean;
  country: boolean;
  venue: boolean;
  category: boolean;
}

export interface EventDiscoveryFilterCardsProps {
  query: string;
  onQueryChange: (value: string) => void;
  dateRange: string;
  onDateRangeChange: (value: string) => void;
  selectedCountries: string[];
  onToggleCountry: (country: string) => void;
  selectedVenueTypes: string[];
  onToggleVenueType: (venueType: string) => void;
  selectedCategories: string[];
  onToggleCategory: (category: string) => void;
  openSections: OpenFilterSections;
  onToggleSection: (key: keyof OpenFilterSections) => void;
}

export function EventDiscoveryFilterCards({
  query,
  onQueryChange,
  dateRange,
  onDateRangeChange,
  selectedCountries,
  onToggleCountry,
  selectedVenueTypes,
  onToggleVenueType,
  selectedCategories,
  onToggleCategory,
  openSections,
  onToggleSection,
}: EventDiscoveryFilterCardsProps) {
  return (
    <div className="space-y-3.5">
      {/* 1. Search Events Card */}
      <div className="rounded-xl border border-gray-200/90 bg-white p-4 shadow-[0_1px_6px_rgba(0,0,0,0.03)]">
        <label
          htmlFor="allevent-search-input"
          className="mb-2.5 block text-[13.5px] font-semibold text-[#2B212B]"
        >
          Search Events
        </label>
        <div className="relative flex items-center">
          <input
            id="allevent-search-input"
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search events"
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-3.5 pr-9 text-[13px] font-normal text-[#2B212B] outline-none transition-colors placeholder:text-gray-400 focus:border-[#ef5360]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 text-gray-400 hover:text-[#ef5360]"
            >
              <X size={16} />
            </button>
          ) : (
            <Search
              size={17}
              className="pointer-events-none absolute right-3 text-[#ef5360]"
              strokeWidth={2}
            />
          )}
        </div>
      </div>

      {/* 2. Select Date Card */}
      <div className="rounded-xl border border-gray-200/90 bg-white p-4 shadow-[0_1px_6px_rgba(0,0,0,0.03)]">
        <button
          type="button"
          onClick={() => onToggleSection("date")}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-[13.5px] font-semibold text-[#2B212B]">Select Date</span>
          {openSections.date ? (
            <ChevronUp size={16} className="text-gray-500" />
          ) : (
            <ChevronDown size={16} className="text-gray-500" />
          )}
        </button>

        {openSections.date && (
          <div className="mt-3.5 space-y-2.5">
            {dateOptions.map((option) => {
              const active = dateRange === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onDateRangeChange(option.value)}
                  className="flex w-full items-center gap-3 py-0.5 text-left text-[13px] font-normal text-[#3A3A3A] transition-colors hover:text-[#ef5360]"
                >
                  <span
                    className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border transition-all ${
                      active
                        ? "border-[#ef5360] bg-[#ef5360]"
                        : "border-gray-300 bg-white"
                    }`}
                  >
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </span>
                  <span className={active ? "font-medium text-[#2B212B]" : ""}>
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Select Country Card */}
      <div className="rounded-xl border border-gray-200/90 bg-white p-4 shadow-[0_1px_6px_rgba(0,0,0,0.03)]">
        <button
          type="button"
          onClick={() => onToggleSection("country")}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-[13.5px] font-semibold text-[#2B212B]">Select Country</span>
          {openSections.country ? (
            <ChevronUp size={16} className="text-gray-500" />
          ) : (
            <ChevronDown size={16} className="text-gray-500" />
          )}
        </button>

        {openSections.country && (
          <div className="mt-3.5 space-y-2.5">
            {countryOptions.map((country) => {
              const checked = selectedCountries.includes(country);
              return (
                <button
                  key={country}
                  type="button"
                  onClick={() => onToggleCountry(country)}
                  className="flex w-full items-center gap-3 py-0.5 text-left text-[13px] font-normal text-[#3A3A3A] transition-colors hover:text-[#ef5360]"
                >
                  <span
                    className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition-all ${
                      checked
                        ? "border-[#ef5360] bg-[#ef5360] text-white"
                        : "border-gray-300 bg-white"
                    }`}
                  >
                    {checked && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span className={checked ? "font-medium text-[#2B212B]" : ""}>{country}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Venue Type Card */}
      <div className="rounded-xl border border-gray-200/90 bg-white p-4 shadow-[0_1px_6px_rgba(0,0,0,0.03)]">
        <button
          type="button"
          onClick={() => onToggleSection("venue")}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-[13.5px] font-semibold text-[#2B212B]">Venue Type</span>
          {openSections.venue ? (
            <ChevronUp size={16} className="text-gray-500" />
          ) : (
            <ChevronDown size={16} className="text-gray-500" />
          )}
        </button>

        {openSections.venue && (
          <div className="mt-3.5 space-y-2.5">
            {venueTypeOptions.map((vType) => {
              const checked = selectedVenueTypes.includes(vType);
              return (
                <button
                  key={vType}
                  type="button"
                  onClick={() => onToggleVenueType(vType)}
                  className="flex w-full items-center gap-3 py-0.5 text-left text-[13px] font-normal text-[#3A3A3A] transition-colors hover:text-[#ef5360]"
                >
                  <span
                    className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition-all ${
                      checked
                        ? "border-[#ef5360] bg-[#ef5360] text-white"
                        : "border-gray-300 bg-white"
                    }`}
                  >
                    {checked && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span className={checked ? "font-medium text-[#2B212B]" : ""}>{vType}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. Category Card with Authentic Zipevent Icons */}
      <div className="rounded-xl border border-gray-200/90 bg-white p-4 shadow-[0_1px_6px_rgba(0,0,0,0.03)]">
        <button
          type="button"
          onClick={() => onToggleSection("category")}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="text-[13.5px] font-semibold text-[#2B212B]">Category</span>
          {openSections.category ? (
            <ChevronUp size={16} className="text-gray-500" />
          ) : (
            <ChevronDown size={16} className="text-gray-500" />
          )}
        </button>

        {openSections.category && (
          <div className="mt-3.5 space-y-2.5">
            {zipeventSidebarCategories.map((cat) => {
              const checked = selectedCategories.includes(cat.label);
              return (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => onToggleCategory(cat.label)}
                  className="flex w-full items-center gap-2.5 py-0.5 text-left text-[13px] font-normal text-[#3A3A3A] transition-colors hover:text-[#ef5360]"
                >
                  <span
                    className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition-all ${
                      checked
                        ? "border-[#ef5360] bg-[#ef5360] text-white"
                        : "border-gray-300 bg-white"
                    }`}
                  >
                    {checked && <Check size={12} strokeWidth={3} />}
                  </span>
                  <img
                    src={cat.iconUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="h-5 w-5 shrink-0 object-contain"
                  />
                  <span className={`truncate ${checked ? "font-medium text-[#2B212B]" : ""}`}>
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

interface EventDiscoveryMobileDrawerProps extends EventDiscoveryFilterCardsProps {
  open: boolean;
  onClose: () => void;
  onReset: () => void;
  totalCount: number;
}

export function EventDiscoveryMobileDrawer({
  open,
  onClose,
  onReset,
  totalCount,
  ...filterProps
}: EventDiscoveryMobileDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative ml-auto flex h-full w-full max-w-xs flex-col bg-[#F7F8FA] shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3.5">
          <span className="text-sm font-semibold text-[#2B212B]">Filter Events</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="grid h-8 w-8 place-items-center rounded-full text-gray-500 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5">
          <EventDiscoveryFilterCards {...filterProps} />
        </div>

        <div className="flex items-center gap-2.5 border-t border-gray-200 bg-white p-3.5">
          <button
            type="button"
            onClick={onReset}
            className="flex-1 rounded-full border border-gray-200 py-2.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full bg-[#ef5360] py-2.5 text-xs font-medium text-white shadow-sm hover:bg-[#ec3746]"
          >
            Show ({totalCount})
          </button>
        </div>
      </div>
    </div>
  );
}
