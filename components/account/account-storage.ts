import { keycloakPublicConfig } from "@/lib/public-config";

export interface AccountOrderItem {
  id?: string;
  ticketTypeId?: string;
  ticketTypeNameSnapshot: string;
  quantity: number;
  unitPrice?: number;
  serviceFee?: number;
  lineTotal?: number;
}

export interface AccountOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  currency: string;
  createdAtUtc: string;
  eventSessionName?: string;
  eventName: string;
  items: AccountOrderItem[];
}

export interface AccountPreferences {
  eventAlerts: boolean;
  personalizedRecommendations: boolean;
  newsletterOffers: boolean;
}

export const DEFAULT_ACCOUNT_PREFERENCES: AccountPreferences = {
  eventAlerts: true,
  personalizedRecommendations: true,
  newsletterOffers: true,
};

export function readSavedFavoriteSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw =
      window.localStorage.getItem("tixflow-favorites") ??
      window.localStorage.getItem("zipevent-favorites") ??
      "[]";
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function writeSavedFavoriteSlugs(slugs: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem("tixflow-favorites", JSON.stringify(slugs));
  } catch {
    // Ignore storage quota errors
  }
}

export function preferencesStorageKey(subject: string): string {
  return `tixflow-account-preferences:${subject || "default"}`;
}

export function readAccountPreferences(subject: string): AccountPreferences {
  if (typeof window === "undefined") return DEFAULT_ACCOUNT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(preferencesStorageKey(subject));
    if (!raw) return DEFAULT_ACCOUNT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AccountPreferences>;
    return {
      eventAlerts: typeof parsed.eventAlerts === "boolean" ? parsed.eventAlerts : true,
      personalizedRecommendations:
        typeof parsed.personalizedRecommendations === "boolean"
          ? parsed.personalizedRecommendations
          : true,
      newsletterOffers:
        typeof parsed.newsletterOffers === "boolean" ? parsed.newsletterOffers : true,
    };
  } catch {
    return DEFAULT_ACCOUNT_PREFERENCES;
  }
}

export function writeAccountPreferences(
  subject: string,
  preferences: AccountPreferences,
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(preferencesStorageKey(subject), JSON.stringify(preferences));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildKeycloakAccountUrl(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const config = keycloakPublicConfig();
    const returnUrl = `${window.location.origin}/account`;
    return `${config.url}/realms/${encodeURIComponent(config.realm)}/account?referrer=${encodeURIComponent(
      config.clientId,
    )}&referrer_uri=${encodeURIComponent(returnUrl)}`;
  } catch {
    return undefined;
  }
}
