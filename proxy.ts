import { NextResponse, type NextRequest } from "next/server";
import { normalizeEventSlug } from "@/lib/event-slug";
import { apiBaseUrl } from "@/lib/public-config";

export async function proxy(request: NextRequest) {
  const baseUrl = apiBaseUrl();
  if (!baseUrl) return NextResponse.next();

  try {
    // Resolve missing slugs before loading.tsx commits the response as HTTP 200.
    const slug = normalizeEventSlug(decodeURIComponent(request.nextUrl.pathname.split("/").at(-1) ?? ""));
    const response = await fetch(`${baseUrl}/api/v1/events/${encodeURIComponent(slug)}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (response.status === 404) {
      return NextResponse.rewrite(new URL("/404", request.url));
    }
  } catch {
    // Let the page's error boundary handle an unavailable backend.
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/events/:slug",
};
